'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { chunkScript, DEFAULT_MAX_WORDS, secondsFor } from '@/lib/prompter';

// ------------------------------------------------------------
// Teleprompter camera (anyisrael.com/prompter).
// iPhone doesn't let any app draw over the built-in Camera, so this page
// opens the camera itself: the preview fills the screen, a few seconds of
// the script sit at the top under the lens, and each take is recorded in
// the browser and saved to Photos through the share sheet.
// Nothing is uploaded: the script and settings stay on the phone.
// ------------------------------------------------------------

type Take = { id: number; line: number; url: string; blob: Blob; ext: string; seconds: number };
type Facing = 'user' | 'environment';

const STORE = 'prompter:v1';
const SAMPLE =
  'Hard work alone will keep you broke.\n\nNot because hard work is bad, but because your hours have a ceiling. There are only so many of them in a day.\n\nLeverage removes that ceiling. Skill, platform, time, network and money.\n\nFollow for more.';

function load(): { script: string; maxWords: number; size: number; facing: Facing; autoNext: boolean; fill: boolean } {
  const d = { script: SAMPLE, maxWords: DEFAULT_MAX_WORDS, size: 30, facing: 'user' as Facing, autoNext: true, fill: false };
  try {
    return { ...d, ...JSON.parse(localStorage.getItem(STORE) || '{}') };
  } catch {
    return d;
  }
}

function pickMime(): { mime: string; ext: string } {
  const options: [string, string][] = [
    ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'mp4'],
    ['video/mp4', 'mp4'],
    ['video/webm;codecs=vp9,opus', 'webm'],
    ['video/webm', 'webm'],
  ];
  for (const [m, e] of options) if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) return { mime: m, ext: e };
  return { mime: '', ext: 'mp4' };
}

// Phone cameras have a 4:3 sensor. Asking for a tall 9:16 picture makes the phone
// crop the sides (a zoomed-in look), so ask for the full 4:3 frame instead.
// Browsers differ on whether width/height are read in portrait or landscape, so if
// the picture still comes back cropped to 16:9, ask again the other way round.
async function openWide(face: Facing): Promise<MediaStream> {
  const audio = { echoCancellation: true, noiseSuppression: true };
  const ask = (width: number, height: number) =>
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: face, width: { ideal: width }, height: { ideal: height }, frameRate: { ideal: 30 } },
      audio,
    });
  let stream = await ask(1920, 1440);
  const ratio = (s: MediaStream) => {
    const { width = 4, height = 3 } = s.getVideoTracks()[0]?.getSettings() ?? {};
    return Math.max(width, height) / Math.max(1, Math.min(width, height));
  };
  if (ratio(stream) > 1.6) {
    stream.getTracks().forEach((t) => t.stop());
    stream = await ask(1440, 1920);
  }
  // Where the browser supports zoom, use the widest setting.
  const track = stream.getVideoTracks()[0];
  const caps = (track?.getCapabilities?.() ?? {}) as { zoom?: { min: number } };
  if (caps.zoom) await track.applyConstraints({ advanced: [{ zoom: caps.zoom.min } as MediaTrackConstraintSet] }).catch(() => {});
  return stream;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Rendered in the browser only (see PrompterLoader), so saved settings can be read up front.
export function Prompter() {
  const [saved] = useState(load);
  const [screen, setScreen] = useState<'script' | 'camera'>('script');
  const [script, setScript] = useState(saved.script);
  const [maxWords, setMaxWords] = useState(saved.maxWords);
  const [size, setSize] = useState(saved.size);
  const [facing, setFacing] = useState<Facing>(saved.facing);
  // false: show the camera's whole picture (bars above/below); true: fill the screen (crops the edges)
  const [fill, setFill] = useState(saved.fill);
  const [autoNext, setAutoNext] = useState(saved.autoNext);
  const [index, setIndex] = useState(0);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [takes, setTakes] = useState<Take[]>([]);
  const [showTakes, setShowTakes] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startRef = useRef(0);
  const wakeRef = useRef<{ release: () => Promise<void> } | null>(null);
  const takeId = useRef(1);

  const lines = useMemo(() => chunkScript(script, maxWords), [script, maxWords]);
  const line = lines[index] ?? '';
  const next = lines[index + 1] ?? '';

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ script, maxWords, size, facing, autoNext, fill }));
    } catch {
      /* private mode: settings just won't be remembered */
    }
  }, [script, maxWords, size, facing, autoNext, fill]);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    wakeRef.current?.release().catch(() => {});
    wakeRef.current = null;
  }, []);

  const startCamera = useCallback(async (face: Facing) => {
    stopCamera();
    try {
      const stream = await openWide(face);
      streamRef.current = stream;
      setError('');
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      // Keep the screen on while recording (iOS 16.4+).
      const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
      wakeRef.current = (await nav.wakeLock?.request('screen').catch(() => null)) ?? null;
    } catch (e) {
      const name = (e as Error)?.name;
      setError(
        name === 'NotAllowedError'
          ? 'Camera or microphone access was blocked. On iPhone: Settings → Safari → Camera and Microphone → Allow, then reload this page.'
          : 'Could not open the camera. Close other apps using it and try again.'
      );
    }
  }, [stopCamera]);

  // The camera is started by the buttons that open or flip it; this only releases it.
  useEffect(() => {
    if (screen !== 'camera') stopCamera();
    return () => stopCamera();
  }, [screen, stopCamera]);

  // The <video> mounts after the camera is requested: attach the stream when it appears.
  const attachVideo = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el && streamRef.current && el.srcObject !== streamRef.current) {
      el.srcObject = streamRef.current;
      el.play().catch(() => {});
    }
  }, []);

  function openCamera() {
    setScreen('camera');
    startCamera(facing);
  }

  function flipCamera() {
    const f: Facing = facing === 'user' ? 'environment' : 'user';
    setFacing(f);
    startCamera(f);
  }

  // Recording timer.
  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setElapsed((Date.now() - startRef.current) / 1000), 200);
    return () => clearInterval(t);
  }, [recording]);

  function startRecording() {
    const stream = streamRef.current;
    if (!stream) return;
    const { mime, ext } = pickMime();
    let rec: MediaRecorder;
    try {
      rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 8_000_000 } : undefined);
    } catch {
      setError('This browser cannot record video. Use Safari on iOS 14.5 or newer.');
      return;
    }
    chunksRef.current = [];
    const lineAtStart = index;
    rec.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: rec.mimeType || mime || 'video/mp4' });
      const seconds = (Date.now() - startRef.current) / 1000;
      setTakes((t) => [...t, { id: takeId.current++, line: lineAtStart, url: URL.createObjectURL(blob), blob, ext, seconds }]);
      flash(`Take saved for line ${lineAtStart + 1}`);
    };
    recRef.current = rec;
    startRef.current = Date.now();
    setElapsed(0);
    rec.start(1000);
    setRecording(true);
  }

  function stopRecording() {
    recRef.current?.stop();
    recRef.current = null;
    setRecording(false);
    if (autoNext) setIndex((i) => Math.min(i + 1, Math.max(0, lines.length - 1)));
  }

  async function saveTake(t: Take) {
    const file = new File([t.blob], `take-${String(t.line + 1).padStart(2, '0')}-${t.id}.${t.ext}`, { type: t.blob.type });
    const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
    if (nav.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch {
        return; // cancelled
      }
    }
    const a = document.createElement('a');
    a.href = t.url;
    a.download = file.name;
    a.click();
  }

  async function saveAll() {
    const files = takes.map((t) => new File([t.blob], `take-${String(t.line + 1).padStart(2, '0')}-${t.id}.${t.ext}`, { type: t.blob.type }));
    const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
    if (files.length && nav.canShare?.({ files })) {
      try {
        await navigator.share({ files });
      } catch {
        /* cancelled */
      }
    } else {
      for (const t of takes) await saveTake(t);
    }
  }

  function deleteTake(id: number) {
    setTakes((ts) => {
      const t = ts.find((x) => x.id === id);
      if (t) URL.revokeObjectURL(t.url);
      return ts.filter((x) => x.id !== id);
    });
  }

  // ---------- Script screen ----------
  if (screen === 'script') {
    return (
      <main className="min-h-[100dvh] bg-black px-5 text-white" style={{ paddingTop: 'max(24px, env(safe-area-inset-top))', paddingBottom: 'max(24px, env(safe-area-inset-bottom))' }}>
        <div className="mx-auto max-w-xl">
          <h1 className="font-display text-3xl font-bold tracking-tight">Teleprompter</h1>
          <p className="mt-2 text-sm text-white/60">
            Paste your script. It’s shown a few seconds at a time at the top of the camera. Leave a blank line wherever you want a new screen.
          </p>
          <textarea
            value={script}
            onChange={(e) => setScript(e.target.value)}
            placeholder="Paste your script here…"
            className="mt-5 h-[42dvh] w-full rounded-2xl border border-white/15 bg-white/[0.04] p-4 text-[17px] leading-relaxed text-white placeholder:text-white/35 focus:border-white/60 focus:outline-none"
          />
          <div className="mt-4 grid gap-4 text-sm">
            <label className="block">
              <span className="flex justify-between text-white/70">
                <span>Words per screen</span>
                <span>
                  {maxWords} words, about {Math.round(maxWords / 2.6)} seconds
                </span>
              </span>
              <input type="range" min={10} max={36} value={maxWords} onChange={(e) => setMaxWords(+e.target.value)} className="mt-2 w-full accent-white" />
            </label>
            <div className="flex flex-wrap gap-2">
              {(['user', 'environment'] as Facing[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFacing(f)}
                  className={`rounded-full border px-4 py-2 ${facing === f ? 'border-white bg-white text-black' : 'border-white/25 text-white/80'}`}
                >
                  {f === 'user' ? 'Front camera' : 'Back camera'}
                </button>
              ))}
              <button
                onClick={() => setAutoNext((v) => !v)}
                className={`rounded-full border px-4 py-2 ${autoNext ? 'border-white bg-white text-black' : 'border-white/25 text-white/80'}`}
              >
                Next line after each take: {autoNext ? 'on' : 'off'}
              </button>
            </div>
          </div>
          <button
            disabled={!lines.length}
            onClick={() => {
              setIndex(0);
              openCamera();
            }}
            className="mt-6 w-full rounded-full bg-white py-4 text-base font-semibold text-black disabled:opacity-40"
          >
            Open camera · {lines.length} {lines.length === 1 ? 'screen' : 'screens'}
          </button>
          {takes.length > 0 && (
            <button onClick={() => { openCamera(); setShowTakes(true); }} className="mt-3 w-full rounded-full border border-white/25 py-3 text-sm text-white/80">
              {takes.length} {takes.length === 1 ? 'take' : 'takes'} recorded, save them
            </button>
          )}
          <p className="mt-5 text-xs text-white/45">
            Tip: in Safari tap Share → Add to Home Screen to open this like an app. Your script stays on this phone only.
          </p>
        </div>
      </main>
    );
  }

  // ---------- Camera screen ----------
  return (
    <main className="fixed inset-0 overflow-hidden bg-black text-white">
      <video
        ref={attachVideo}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 h-full w-full ${fill ? 'object-cover' : 'object-contain'}`}
        style={{ transform: facing === 'user' ? 'scaleX(-1)' : undefined }}
      />

      {/* Script, right under the front camera */}
      <div
        className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/85 via-black/65 to-transparent px-5 pb-10"
        style={{ paddingTop: 'max(14px, env(safe-area-inset-top))' }}
      >
        <div className="flex items-center justify-between text-xs text-white/60">
          <button onClick={() => !recording && setScreen('script')} className="rounded-full bg-white/10 px-3 py-1.5 text-white/90 disabled:opacity-40" disabled={recording}>
            Edit script
          </button>
          <span>
            {Math.min(index + 1, lines.length)} / {lines.length} · ~{secondsFor(line)}s
          </span>
          <span className="flex gap-1">
            <button onClick={() => setSize((s) => Math.max(18, s - 2))} className="h-7 w-7 rounded-full bg-white/10" aria-label="Smaller text">A−</button>
            <button onClick={() => setSize((s) => Math.min(48, s + 2))} className="h-7 w-7 rounded-full bg-white/10" aria-label="Bigger text">A+</button>
          </span>
        </div>
        <p className="mt-3 font-display font-bold leading-[1.18] tracking-tight text-white" style={{ fontSize: size }}>
          {line}
        </p>
        {next && (
          <p className="mt-3 leading-snug text-white/40" style={{ fontSize: Math.round(size * 0.55) }}>
            {next}
          </p>
        )}
      </div>

      {error && (
        <div className="absolute inset-x-5 top-1/2 -translate-y-1/2 rounded-2xl bg-black/90 p-5 text-sm leading-relaxed">
          {error}
          <button onClick={() => startCamera(facing)} className="mt-4 block w-full rounded-full bg-white py-3 font-semibold text-black">
            Try again
          </button>
        </div>
      )}

      {toast && <div className="absolute inset-x-0 bottom-40 text-center text-sm"><span className="rounded-full bg-black/75 px-4 py-2">{toast}</span></div>}

      {/* Controls */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-6 pt-10" style={{ paddingBottom: 'max(22px, env(safe-area-inset-bottom))' }}>
        {recording && <p className="mb-3 text-center font-mono text-sm text-red-400">● {fmt(elapsed)}</p>}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={recording || index === 0}
            className="h-14 w-20 rounded-full bg-white/15 text-sm font-semibold disabled:opacity-30"
          >
            Back
          </button>
          <button
            onClick={recording ? stopRecording : startRecording}
            aria-label={recording ? 'Stop recording' : 'Start recording'}
            className="grid h-20 w-20 place-items-center rounded-full border-4 border-white"
          >
            <span className={recording ? 'h-8 w-8 rounded-md bg-red-500' : 'h-16 w-16 rounded-full bg-red-500'} />
          </button>
          <button
            onClick={() => setIndex((i) => Math.min(lines.length - 1, i + 1))}
            disabled={recording || index >= lines.length - 1}
            className="h-14 w-20 rounded-full bg-white text-sm font-semibold text-black disabled:opacity-30"
          >
            Next
          </button>
        </div>
        <div className="mt-4 flex justify-between text-xs text-white/70">
          <button onClick={() => !recording && flipCamera()} disabled={recording}>
            Flip camera
          </button>
          <button onClick={() => setFill((f) => !f)}>{fill ? 'Show full view' : 'Fill screen'}</button>
          <button onClick={() => setShowTakes(true)} disabled={recording}>
            Takes ({takes.length})
          </button>
        </div>
      </div>

      {/* Takes sheet */}
      {showTakes && (
        <div className="absolute inset-0 flex items-end bg-black/60" onClick={() => setShowTakes(false)}>
          <div
            className="max-h-[75dvh] w-full overflow-y-auto rounded-t-3xl bg-[#111] p-5"
            style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="font-display text-xl font-bold">Your takes</p>
              <button onClick={() => setShowTakes(false)} className="text-sm text-white/60">Close</button>
            </div>
            <p className="mt-1 text-xs text-white/50">Tap Save, then “Save Video” to put it in Photos. Takes are lost if you close this page.</p>
            {takes.length === 0 && <p className="mt-6 text-sm text-white/60">No takes yet.</p>}
            <ul className="mt-4 space-y-3">
              {takes.map((t) => (
                <li key={t.id} className="flex items-center gap-3 rounded-2xl bg-white/[0.05] p-3">
                  <video src={t.url} className="h-16 w-12 rounded-lg bg-black object-cover" muted playsInline />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">Line {t.line + 1} · {fmt(t.seconds)}</p>
                    <p className="truncate text-xs text-white/50">{lines[t.line]}</p>
                  </div>
                  <button onClick={() => saveTake(t)} className="rounded-full bg-white px-3 py-2 text-xs font-semibold text-black">Save</button>
                  <button onClick={() => deleteTake(t.id)} className="px-2 text-xs text-white/50">Delete</button>
                </li>
              ))}
            </ul>
            {takes.length > 1 && (
              <button onClick={saveAll} className="mt-4 w-full rounded-full bg-white py-3 text-sm font-semibold text-black">
                Save all {takes.length} takes
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
