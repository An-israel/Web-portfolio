'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { MonoLabel } from '@/components/site/MonoLabel';
import { checkSave, notify, refreshSite } from '@/lib/admin-client';
import { compressImage } from '@/lib/image-compress';
import { mergeSettings } from '@/lib/data/site';
import type { SiteStats } from '@/types';

const URL_RE = /^https?:\/\/.+/;

type UploadKind = 'profile' | 'resume' | 'logo' | 'hero' | 'hero2' | 'hero3' | 'aboutme';
const UPLOAD_KEY = {
  profile: 'profile_image_url',
  resume: 'resume_url',
  logo: 'logo_url',
  hero: 'me_hero_photo',
  hero2: 'me_hero_photo_2',
  hero3: 'me_hero_photo_3',
  aboutme: 'me_about_photo',
} as const;
const UPLOAD_DONE: Record<UploadKind, string> = {
  profile: 'Profile photo updated.',
  resume: 'Résumé updated.',
  logo: 'Logo updated.',
  hero: 'Home photo updated.',
  aboutme: 'About photo updated.',
  hero2: 'Home photo 2 updated.',
  hero3: 'Home photo 3 updated.',
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Text settings saved by this page (stats + budgets are handled separately).
const TEXT_KEYS = [
  'hero_headline',
  'hero_subline',
  'email',
  'github_url',
  'x_url',
  'linkedin_url',
  'resume_url',
  'profile_image_url',
  'logo_url',
  'about_headline',
  'about_intro',
  'about_story',
  'home_approach',
  'about_principles',
  'about_toolbox',
  'about_timeline',
  'payment_bank',
  'payment_account',
  'payment_name',
  'whatsapp_number',
  'me_tagline',
  'me_intro',
  'me_pillars',
  'me_values',
  'me_stats',
  'me_quote',
  'me_location',
  'me_hero_photo',
  'me_hero_photo_2',
  'me_hero_photo_3',
  'me_headline',
  'me_cta_label',
  'me_cta_url',
  'me_about_photo',
  'instagram_url',
  'tiktok_url',
  'youtube_url',
  'facebook_url',
  'google_site_verification',
  'bing_site_verification',
  'links_bio',
  'links_newsletter_title',
  'links_newsletter_text',
] as const;
type TextKey = (typeof TEXT_KEYS)[number];

const REQUIRED: [TextKey, string][] = [
  ['hero_headline', 'Hero headline'],
  ['email', 'Contact email'],
  ['me_tagline', 'Tagline (anyisrael.com)'],
  ['payment_bank', 'Bank'],
  ['payment_account', 'Account number'],
  ['payment_name', 'Account name'],
  ['whatsapp_number', 'WhatsApp number'],
];

export default function SettingsAdmin() {
  const [s, setS] = useState<Record<TextKey, string>>({} as Record<TextKey, string>);
  const [stats, setStats] = useState<SiteStats>({
    products_shipped: '',
    years_building: '',
    stack_depth: '',
    response_time: '',
  });
  const [budgets, setBudgets] = useState<string[]>([]);
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<UploadKind | ''>('');

  useEffect(() => {
    createClient()
      .from('site_settings')
      .select('key, value')
      .then(({ data }) => {
        // Show exactly what the live site uses — stored value, or the default where none is stored.
        const merged = mergeSettings(new Map((data || []).map((r) => [r.key, r.value])));
        const text = {} as Record<TextKey, string>;
        for (const k of TEXT_KEYS) text[k] = (merged[k] as string | null) ?? '';
        setS(text);
        setStats(merged.stats);
        setBudgets(merged.budget_options);
        setLoading(false);
      });
  }, []);

  const set = (k: TextKey, v: string) => setS((prev) => ({ ...prev, [k]: v }));

  async function save() {
    setError('');
    setSaved('');
    for (const [k, label] of REQUIRED) {
      if (!s[k]?.trim()) return setError(`${label} can’t be empty — it’s shown on the site.`);
    }
    if (!EMAIL_RE.test(s.email.trim())) return setError('Contact email must be a valid email address.');
    for (const k of ['github_url', 'x_url', 'linkedin_url', 'instagram_url', 'tiktok_url', 'youtube_url', 'facebook_url', 'resume_url'] as const) {
      if (s[k] && !URL_RE.test(s[k])) return setError(`${k} must be a valid URL starting with https:// (or empty).`);
    }
    const cta = (s.me_cta_url ?? '').trim();
    if (cta && !(/^\/(?!\/)/.test(cta) || /^https?:\/\/\S+$/i.test(cta))) {
      return setError('Button link must be a page on your site (starting with /) or a full link starting with https://');
    }
    const cleanBudgets = budgets.map((b) => b.trim()).filter(Boolean);
    if (!cleanBudgets.length) return setError('Add at least one budget option.');

    // Never send SQL NULL — site_settings.value is NOT NULL. Empty optional
    // URLs are stored as '' and read back as "unset".
    const rows = [
      ...TEXT_KEYS.map((key) => ({ key, value: (s[key] ?? '').trim() })),
      { key: 'stats', value: stats },
      { key: 'budget_options', value: cleanBudgets },
    ];
    setSaving(true);
    const res = await createClient().from('site_settings').upsert(rows as never, { onConflict: 'key' });
    setSaving(false);
    if (res.error) return setError(res.error.message);
    refreshSite();
    setSaved('Saved — live on the site now.');
    setTimeout(() => setSaved(''), 2500);
  }

  // Uploads save straight away — no need to press Save afterwards.
  async function upload(kind: UploadKind, original: File) {
    setError('');
    setUploading(kind);
    const supabase = createClient();
    const photo = kind !== 'resume' && kind !== 'logo';
    const file = photo ? await compressImage(original, kind === 'profile' ? 1200 : 1800) : original;
    const ext = kind === 'resume' ? 'pdf' : file.name.split('.').pop();
    // Logos keep their format (SVG/PNG with transparency).
    const path = `${kind}-${Date.now()}.${ext}`;
    const { error: e } = await supabase.storage.from('site-assets').upload(path, file, { upsert: true });
    if (e) {
      setUploading('');
      return setError(e.message);
    }
    const { data } = supabase.storage.from('site-assets').getPublicUrl(path);
    const key: TextKey = UPLOAD_KEY[kind];
    const res = await supabase.from('site_settings').upsert({ key, value: data.publicUrl } as never, { onConflict: 'key' });
    setUploading('');
    if (checkSave(res)) {
      set(key, data.publicUrl);
      notify(UPLOAD_DONE[kind], 'success');
    }
  }

  if (loading) return <p className="text-[var(--mist)]">Loading…</p>;

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl text-[var(--platinum)] mb-1">Settings</h1>
      <MonoLabel className="text-[var(--mist)]">SITE CONFIGURATION</MonoLabel>

      <div className="mt-8 space-y-5">
        {/* Profile photo */}
        <div>
          <MonoLabel className="text-[var(--mist)] block mb-2">PROFILE PHOTO (SHOWN ON THE ABOUT PAGE — SAVES ON UPLOAD)</MonoLabel>
          <div className="flex items-center gap-4">
            <div className="w-20 h-24 rounded-md border border-[var(--steel)] bg-[var(--graphite)] overflow-hidden shrink-0 flex items-center justify-center">
              {uploading === 'profile' ? (
                <Loader2 className="w-5 h-5 animate-spin text-[var(--mist)]" />
              ) : s.profile_image_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={s.profile_image_url} alt="profile" className="w-full h-full object-cover" />
              ) : (
                <span className="metal-text font-display text-2xl">AI</span>
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              disabled={!!uploading}
              onChange={(e) => e.target.files?.[0] && upload('profile', e.target.files[0])}
              className="text-sm text-[var(--mist)]"
            />
          </div>
        </div>

        {/* Logo */}
        <div>
          <MonoLabel className="text-[var(--mist)] block mb-2">LOGO (SHOWN IN THE MENU — SAVES ON UPLOAD)</MonoLabel>
          <div className="flex flex-wrap items-center gap-4">
            <div className="h-14 min-w-40 px-4 rounded-md border border-[var(--steel)] bg-[var(--obsidian)] flex items-center justify-center">
              {uploading === 'logo' ? (
                <Loader2 className="w-5 h-5 animate-spin text-[var(--mist)]" />
              ) : s.logo_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={s.logo_url} alt="Logo" className="max-h-9 w-auto" />
              ) : (
                <span className="mono-label text-[var(--platinum)]">ANIEKAN ISRAEL<span className="text-[var(--red)]">.</span></span>
              )}
            </div>
            <input
              type="file"
              accept="image/png,image/svg+xml,image/webp"
              disabled={!!uploading}
              onChange={(e) => e.target.files?.[0] && upload('logo', e.target.files[0])}
              className="text-sm text-[var(--mist)]"
            />
            {s.logo_url && (
              <button onClick={() => set('logo_url', '')} className="mono-label text-[var(--mist)] hover:text-[var(--danger)]">
                Use text wordmark (then Save)
              </button>
            )}
          </div>
          <p className="mt-1 text-xs text-[var(--mist)]">Use a white or red logo on a transparent background (SVG or PNG).</p>
        </div>

        {/* Personal site */}
        <Group title="ANYISRAEL.COM — PERSONAL SITE">
          <div>
            <p className="text-xs text-[var(--mist)] mb-3">
              Home page photos — they slowly crossfade into each other and melt into the black. Upload saves straight away.
              Portrait photos on a dark background blend best.
            </p>
            <div className="grid grid-cols-3 gap-4">
              {(
                [
                  ['hero', 'Photo 1 (shows first)', s.me_hero_photo],
                  ['hero2', 'Photo 2', s.me_hero_photo_2],
                  ['hero3', 'Photo 3', s.me_hero_photo_3],
                ] as const
              ).map(([kind, label, src]) => (
                <PhotoPick
                  key={kind}
                  label={label}
                  src={src}
                  busy={uploading === kind}
                  disabled={!!uploading}
                  onPick={(f) => upload(kind, f)}
                  onRemove={kind === 'hero' ? undefined : () => set(UPLOAD_KEY[kind], '')}
                />
              ))}
            </div>
            <p className="mt-2 text-xs text-[var(--mist)]">“Remove” takes a photo out of the rotation (then press Save).</p>
          </div>
          <Field label="Headline — each sentence on its own line, the last one in red *" v={s.me_headline} on={(v) => set('me_headline', v)} />
          <Field label="Line under the headline" v={s.me_intro} on={(v) => set('me_intro', v)} area />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Button text *" v={s.me_cta_label} on={(v) => set('me_cta_label', v)} />
            <Field label="Button link — /contact?topic=Coaching or a booking link (https://…) *" v={s.me_cta_url} on={(v) => set('me_cta_url', v)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <PhotoPick
              label="“About me” section photo"
              src={s.me_about_photo}
              busy={uploading === 'aboutme'}
              disabled={!!uploading}
              onPick={(f) => upload('aboutme', f)}
            />
          </div>
          <Field label="Tagline (also the scrolling ribbon) *" v={s.me_tagline} on={(v) => set('me_tagline', v)} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Quote (About page)" v={s.me_quote} on={(v) => set('me_quote', v)} />
            <Field label="Location" v={s.me_location} on={(v) => set('me_location', v)} />
          </div>
          <Field
            label="What I do — one per line: Title | description (4 lines)"
            v={s.me_pillars}
            on={(v) => set('me_pillars', v)}
            area
            rows={4}
            mono
          />
          <Field label="Stats — one per line: Number | label" v={s.me_stats} on={(v) => set('me_stats', v)} area rows={4} mono />
          <Field label="Values — one per line: Title | description" v={s.me_values} on={(v) => set('me_values', v)} area rows={3} mono />
          <p className="text-xs text-[var(--mist)]">Clear a field and save to go back to the default wording.</p>
        </Group>

        {/* Link in bio */}
        <Group title="LINK IN BIO (ANYISRAEL.COM/LINKS)">
          <Field label="Bio under your name" v={s.links_bio} on={(v) => set('links_bio', v)} area rows={2} />
          <Field label="Newsletter heading" v={s.links_newsletter_title} on={(v) => set('links_newsletter_title', v)} />
          <Field label="Newsletter text" v={s.links_newsletter_text} on={(v) => set('links_newsletter_text', v)} area rows={2} />
          <p className="text-xs text-[var(--mist)]">
            The photo is your profile photo above. Add buttons, banners, products and freebies under Link in bio.
          </p>
        </Group>

        {/* Home */}
        <Group title="PORTFOLIO HOME PAGE">
          <Field label="Hero headline (last word is highlighted)" v={s.hero_headline} on={(v) => set('hero_headline', v)} />
          <Field label="Hero subline" v={s.hero_subline} on={(v) => set('hero_subline', v)} area />
          <Field label="“The approach” paragraph" v={s.home_approach} on={(v) => set('home_approach', v)} area rows={4} />
          <div>
            <MonoLabel className="text-[var(--mist)] block mb-2">STATS (ALSO USED IN THE TICKER UNDER THE HERO)</MonoLabel>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Products shipped" v={stats.products_shipped} on={(v) => setStats({ ...stats, products_shipped: v })} />
              <Field label="Years building" v={stats.years_building} on={(v) => setStats({ ...stats, years_building: v })} />
              <Field label="Disciplines (number)" v={stats.stack_depth} on={(v) => setStats({ ...stats, stack_depth: v })} />
              <Field label="Response time" v={stats.response_time} on={(v) => setStats({ ...stats, response_time: v })} />
            </div>
          </div>
        </Group>

        {/* About */}
        <Group title="ABOUT PAGE">
          <Field label="About headline" v={s.about_headline} on={(v) => set('about_headline', v)} />
          <Field label="About intro (one line)" v={s.about_intro} on={(v) => set('about_intro', v)} area />
          <Field label="About story (each line = a paragraph)" v={s.about_story} on={(v) => set('about_story', v)} area rows={8} />
          <Field
            label="How I work — one per line: Title | description"
            v={s.about_principles}
            on={(v) => set('about_principles', v)}
            area
            rows={4}
            mono
          />
          <Field
            label="Toolbox — one per line: Group: item, item, item"
            v={s.about_toolbox}
            on={(v) => set('about_toolbox', v)}
            area
            rows={4}
            mono
          />
          <Field label="Timeline — one per line: Year | milestone" v={s.about_timeline} on={(v) => set('about_timeline', v)} area rows={4} mono />
        </Group>

        {/* Contact */}
        <Group title="CONTACT & SOCIAL">
          <Field label="Contact email" v={s.email} on={(v) => set('email', v)} />
          <Field label="GitHub URL" v={s.github_url} on={(v) => set('github_url', v)} />
          <Field label="X (Twitter) URL" v={s.x_url} on={(v) => set('x_url', v)} />
          <Field label="LinkedIn URL" v={s.linkedin_url} on={(v) => set('linkedin_url', v)} />
          <Field label="Instagram URL" v={s.instagram_url} on={(v) => set('instagram_url', v)} />
          <Field label="TikTok URL" v={s.tiktok_url} on={(v) => set('tiktok_url', v)} />
          <Field label="YouTube URL" v={s.youtube_url} on={(v) => set('youtube_url', v)} />
          <Field label="Facebook URL" v={s.facebook_url} on={(v) => set('facebook_url', v)} />
        </Group>

        {/* Search engines */}
        <Group title="SEARCH ENGINES (GOOGLE & BING VERIFICATION)">
          <Field
            label="Google Search Console code — paste only the content value from the HTML tag"
            v={s.google_site_verification}
            on={(v) => set('google_site_verification', v.replace(/.*content=["']([^"']+)["'].*/i, '$1').trim())}
          />
          <Field
            label="Bing Webmaster Tools code (msvalidate.01) — content value only"
            v={s.bing_site_verification}
            on={(v) => set('bing_site_verification', v.replace(/.*content=["']([^"']+)["'].*/i, '$1').trim())}
          />
          <p className="text-xs text-[var(--mist)]">
            Pasting the whole &lt;meta …&gt; tag also works — only the code is kept. Easiest of all: verify the whole domain
            with a DNS record instead (see the SEO playbook).
          </p>
        </Group>

        <div>
          <MonoLabel className="text-[var(--mist)] block mb-2">HIRE-FORM BUDGET OPTIONS (ONE PER LINE)</MonoLabel>
          <textarea
            value={budgets.join('\n')}
            onChange={(e) => setBudgets(e.target.value.split('\n'))}
            rows={6}
            className="w-full rounded-md border border-[var(--steel)] bg-[var(--graphite)] px-4 py-2.5 text-sm text-[var(--platinum)] focus:border-[var(--silver)] focus:outline-none resize-y font-mono"
          />
          <p className="mt-1 text-xs text-[var(--mist)]">These are the budget choices visitors pick from on /hire.</p>
        </div>

        {/* Payments (coaching) */}
        <Group title="PAYMENTS (COACHING POPUP)">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Bank *" v={s.payment_bank} on={(v) => set('payment_bank', v)} />
            <Field label="Account number *" v={s.payment_account} on={(v) => set('payment_account', v)} />
            <Field label="Account name *" v={s.payment_name} on={(v) => set('payment_name', v)} />
            <Field label="WhatsApp number *" v={s.whatsapp_number} on={(v) => set('whatsapp_number', v)} />
          </div>
          <p className="text-xs text-[var(--mist)]">
            Shown when someone clicks Enrol on a course. WhatsApp number is used for the “send receipt”
            button and the Hire form’s WhatsApp fallback (Nigerian 0… numbers auto-convert to +234).
          </p>
        </Group>

        <div>
          <MonoLabel className="text-[var(--mist)] block mb-2">RÉSUMÉ (PDF — SAVES ON UPLOAD)</MonoLabel>
          {s.resume_url && (
            <a href={s.resume_url} target="_blank" rel="noreferrer" className="mono-label text-[var(--silver)] block mb-2">
              Current résumé →
            </a>
          )}
          <div className="flex items-center gap-3">
            <input
              type="file"
              accept="application/pdf"
              disabled={!!uploading}
              onChange={(e) => e.target.files?.[0] && upload('resume', e.target.files[0])}
              className="text-sm text-[var(--mist)]"
            />
            {uploading === 'resume' && <Loader2 className="w-4 h-4 animate-spin text-[var(--mist)]" />}
          </div>
        </div>

        {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
        {saved && <p className="text-sm text-[var(--success)]">{saved}</p>}

        <button
          onClick={save}
          disabled={saving || !!uploading}
          className="rounded-md bg-[var(--white)] text-[var(--obsidian)] px-6 py-3 text-sm font-semibold disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </div>
  );
}

function PhotoPick({
  label,
  src,
  busy,
  disabled,
  onPick,
  onRemove,
}: {
  label: string;
  src: string;
  busy: boolean;
  disabled: boolean;
  onPick: (f: File) => void;
  onRemove?: () => void;
}) {
  return (
    <div>
      <p className="text-xs text-[var(--mist)] mb-2">{label}</p>
      <div className="aspect-[4/5] w-full max-w-[160px] rounded-md border border-[var(--steel)] bg-[var(--obsidian)] overflow-hidden flex items-center justify-center">
        {busy ? (
          <Loader2 className="w-5 h-5 animate-spin text-[var(--mist)]" />
        ) : src ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={src} alt="" className="w-full h-full object-cover" />
        ) : (
          <span className="text-xs text-[var(--mist)]">Default</span>
        )}
      </div>
      <input
        type="file"
        accept="image/*"
        disabled={disabled}
        onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])}
        className="mt-2 w-full text-xs text-[var(--mist)]"
      />
      {onRemove && src && (
        <button type="button" onClick={onRemove} className="mt-1 mono-label text-[var(--mist)] hover:text-[var(--danger)]">
          Remove
        </button>
      )}
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-[var(--steel)] p-4 space-y-4">
      <MonoLabel className="text-[var(--platinum)]">{title}</MonoLabel>
      {children}
    </div>
  );
}

function Field({
  label,
  v,
  on,
  area,
  rows = 3,
  mono,
}: {
  label: string;
  v: string;
  on: (v: string) => void;
  area?: boolean;
  rows?: number;
  mono?: boolean;
}) {
  const cls = `w-full rounded-md border border-[var(--steel)] bg-[var(--graphite)] px-4 py-2.5 text-sm text-[var(--platinum)] focus:border-[var(--silver)] focus:outline-none ${mono ? 'font-mono' : ''}`;
  return (
    <div>
      <MonoLabel className="text-[var(--mist)] block mb-2">{label.toUpperCase()}</MonoLabel>
      {area ? (
        <textarea value={v ?? ''} onChange={(e) => on(e.target.value)} rows={rows} className={`${cls} resize-y`} />
      ) : (
        <input value={v ?? ''} onChange={(e) => on(e.target.value)} className={cls} />
      )}
    </div>
  );
}
