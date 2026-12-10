// ------------------------------------------------------------
// Renders the 100 free-resource covers in the site's look
// (black · white · red, Inter Tight / Inter / JetBrains Mono).
//
//   node --experimental-strip-types scripts/render-resource-covers.ts [numbers…]
//
// Writes public/resources/covers/NNN.webp (800×1000). Needs Playwright's
// Chromium and ImageMagick (`convert`) on the machine running it.
// ------------------------------------------------------------
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { FREE_RESOURCES, categoryLabel, type FreeResource } from '../src/lib/free-resources.ts';

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  playwright = require(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright'));
}

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'public/resources/covers');
const FONTS = `file://${path.join(ROOT, 'public/fonts')}`;
const W = 800;
const H = 1000;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function html(x: FreeResource) {
  const no = String(x.n).padStart(3, '0');
  // A red full stop like the site's headings, unless the title already ends in punctuation.
  const title = /[.?!)]$/.test(x.title) ? esc(x.title) : `${esc(x.title)}<span class="dot">.</span>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Inter Tight"; font-weight: 100 900; src: url("${FONTS}/inter-tight-latin-wght-normal.woff2") format("woff2"); }
@font-face { font-family: "Inter Tight"; font-weight: 100 900; src: url("${FONTS}/inter-tight-latin-ext-wght-normal.woff2") format("woff2"); unicode-range: U+0100-02BA, U+2020, U+20A0-20AB, U+20AD-20C0; }
@font-face { font-family: "Inter"; font-weight: 100 900; src: url("${FONTS}/inter-latin-wght-normal.woff2") format("woff2"); }
@font-face { font-family: "JetBrains Mono"; font-weight: 100 900; src: url("${FONTS}/jetbrains-mono-latin-wght-normal.woff2") format("woff2"); }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: ${W}px; height: ${H}px; background: #000; overflow: hidden; }
.cover { position: relative; width: ${W}px; height: ${H}px; padding: 64px; display: flex; flex-direction: column;
  background:
    radial-gradient(circle at 88% 6%, rgba(255,0,0,.55), transparent 42%),
    radial-gradient(circle at 10% 110%, rgba(255,0,0,.16), transparent 40%),
    #000;
  color: #fff; font-family: "Inter", sans-serif; }
.frame { position: absolute; inset: 24px; border: 1px solid rgba(255,255,255,.09); border-radius: 28px; pointer-events: none; }
.ghost { position: absolute; right: 36px; bottom: 120px; font-family: "Inter Tight"; font-weight: 800; font-size: 380px;
  line-height: .8; letter-spacing: -.06em; color: transparent; -webkit-text-stroke: 2px rgba(255,255,255,.07); }
.top { display: flex; justify-content: space-between; align-items: center; font-family: "JetBrains Mono"; font-size: 19px;
  letter-spacing: .18em; text-transform: uppercase; }
.pill { display: inline-flex; align-items: center; gap: 12px; padding: 12px 20px; border-radius: 999px;
  background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.14); }
.pill i { width: 10px; height: 10px; border-radius: 50%; background: #ff0000; display: block; }
.free { color: #fff; font-weight: 600; } .sep { color: rgba(255,255,255,.35); } .cat { color: rgba(255,255,255,.75); }
.no { color: rgba(255,255,255,.55); }
.body { margin-top: auto; position: relative; }
h1 { font-family: "Inter Tight"; font-weight: 700; letter-spacing: -.035em; line-height: 1; max-width: 660px; }
.dot { color: #ff0000; }
.rule { width: 72px; height: 6px; background: #ff0000; border-radius: 3px; margin: 40px 0 28px; }
.sub { font-size: 29px; line-height: 1.38; color: rgba(255,255,255,.68); max-width: 620px;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.foot { margin-top: 56px; display: flex; justify-content: space-between; align-items: center; }
.brand { font-family: "Inter Tight"; font-weight: 700; font-size: 24px; letter-spacing: .08em; }
.site { font-family: "JetBrains Mono"; font-size: 18px; letter-spacing: .14em; color: rgba(255,255,255,.45); text-transform: uppercase; }
</style></head><body><div class="cover">
  <div class="frame"></div>
  <div class="ghost">${x.n}</div>
  <div class="top"><span class="pill"><i></i><span class="free">Free</span><span class="sep">·</span><span class="cat">${esc(categoryLabel(x.category))}</span></span><span class="no">No. ${no}</span></div>
  <div class="body">
    <h1 id="t">${title}</h1>
    <div class="rule"></div>
    <p class="sub">${esc(x.subtitle)}</p>
  </div>
  <div class="foot"><span class="brand">ANIEKAN ISRAEL<span class="dot">.</span></span><span class="site">anyisrael.com</span></div>
</div>
<script>
  // Biggest title that fits in at most 4 lines / 400px.
  const t = document.getElementById('t');
  for (let s = 104; s >= 52; s -= 2) { t.style.fontSize = s + 'px'; if (t.scrollHeight <= 400 && t.scrollWidth <= 672) break; }
</script></body></html>`;
}

const only = process.argv.slice(2).map(Number).filter(Boolean);
const list = only.length ? FREE_RESOURCES.filter((x) => only.includes(x.n)) : FREE_RESOURCES;

mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(path.join(tmpdir(), 'covers-'));
const browser = await playwright.chromium.launch({ args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
try {
  for (const x of list) {
    const file = path.join(tmp, 'cover.html');
    writeFileSync(file, html(x));
    await page.goto(`file://${file}`);
    await page.evaluate(() => document.fonts.ready);
    const png = path.join(tmp, 'cover.png');
    await page.screenshot({ path: png });
    const out = path.join(OUT, `${String(x.n).padStart(3, '0')}.webp`);
    execFileSync('convert', [png, '-quality', '84', '-define', 'webp:method=6', out]);
    process.stdout.write(`${x.n} `);
  }
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`\n${list.length} covers → ${path.relative(ROOT, OUT)}`);
