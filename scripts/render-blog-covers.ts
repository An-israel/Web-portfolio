// ------------------------------------------------------------
// Renders blog post covers in the same look as the resource covers
// (black · white · red, Inter Tight / Inter / JetBrains Mono).
//
//   node --experimental-strip-types scripts/render-blog-covers.ts [slugs…]
//
// Writes public/blog/covers/<slug>.webp (1600×900). Add new posts to POSTS
// below, or upload any image as a cover in Admin → Blog. Needs Playwright's
// Chromium and ImageMagick (`convert`) on the machine running it.
// ------------------------------------------------------------
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

interface Post { slug: string; title: string; topic: string }
const POSTS: Post[] = [
  { slug: "stop-waiting-to-feel-ready", title: "Stop waiting to feel ready: how to start before you're confident", topic: "Mindset" },
  { slug: "how-much-to-charge-for-a-logo-in-nigeria", title: "How much to charge for a logo in Nigeria (2026 prices)", topic: "Design" },
  { slug: "how-i-build-a-client-website-in-48-hours", title: "How I build a client website in 48 hours", topic: "Websites & code" },
  { slug: "chatgpt-prompts-for-creators", title: "30 ChatGPT prompts I use every week as a creator", topic: "AI" },
  { slug: "build-a-personal-brand-from-zero-in-90-days", title: "How to build a personal brand from zero in 90 days", topic: "Personal brand" },
  { slug: "capcut-vs-premiere-pro-for-beginners", title: "CapCut vs Premiere Pro: which should a beginner use?", topic: "Content & video" },
  { slug: "beliefs-of-high-performers", title: "The 5 beliefs that separate high performers from everyone else", topic: "Mindset" },
  { slug: "get-your-first-freelance-client-without-a-portfolio", title: "How to get your first freelance client without a portfolio", topic: "Business" },
  { slug: "accept-payments-on-your-website-with-paystack", title: "How to accept payments on your website with Paystack", topic: "Websites & code" },
  { slug: "why-your-niche-isnt-working", title: "Why your niche isn't working (and how to find the right one)", topic: "Personal brand" },
  { slug: "what-i-learned-speaking-to-1000-young-people", title: "What I learned speaking to 1,000 young people", topic: "Life" },
  { slug: "are-you-the-problem", title: "Are you the problem? The question that changed my life", topic: "Mindset" },
];

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  playwright = require(path.join(execFileSync('npm', ['root', '-g']).toString().trim(), 'playwright'));
}

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'public/blog/covers');
const FONTS = `file://${path.join(ROOT, 'public/fonts')}`;
const W = 1600;
const H = 900;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function html(x: Post, n: number) {
  // A red full stop like the site's headings, unless the title already ends in punctuation.
  const title = /[.?!)]$/.test(x.title) ? esc(x.title) : `${esc(x.title)}<span class="dot">.</span>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Inter Tight"; font-weight: 100 900; src: url("${FONTS}/inter-tight-latin-wght-normal.woff2") format("woff2"); }
@font-face { font-family: "Inter Tight"; font-weight: 100 900; src: url("${FONTS}/inter-tight-latin-ext-wght-normal.woff2") format("woff2"); unicode-range: U+0100-02BA, U+2020, U+20A0-20AB, U+20AD-20C0; }
@font-face { font-family: "Inter"; font-weight: 100 900; src: url("${FONTS}/inter-latin-wght-normal.woff2") format("woff2"); }
@font-face { font-family: "JetBrains Mono"; font-weight: 100 900; src: url("${FONTS}/jetbrains-mono-latin-wght-normal.woff2") format("woff2"); }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: ${W}px; height: ${H}px; background: #000; overflow: hidden; }
.cover { position: relative; width: ${W}px; height: ${H}px; padding: 72px 88px; display: flex; flex-direction: column;
  background:
    radial-gradient(circle at 88% 6%, rgba(255,0,0,.55), transparent 42%),
    radial-gradient(circle at 10% 110%, rgba(255,0,0,.16), transparent 40%),
    #000;
  color: #fff; font-family: "Inter", sans-serif; }
.frame { position: absolute; inset: 24px; border: 1px solid rgba(255,255,255,.09); border-radius: 28px; pointer-events: none; }
.ghost { position: absolute; right: 60px; bottom: 40px; font-family: "Inter Tight"; font-weight: 800; font-size: 560px;
  line-height: .8; letter-spacing: -.06em; color: transparent; -webkit-text-stroke: 2px rgba(255,255,255,.07); }
.top { display: flex; justify-content: space-between; align-items: center; font-family: "JetBrains Mono"; font-size: 22px;
  letter-spacing: .18em; text-transform: uppercase; }
.pill { display: inline-flex; align-items: center; gap: 12px; padding: 12px 20px; border-radius: 999px;
  background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.14); }
.pill i { width: 10px; height: 10px; border-radius: 50%; background: #ff0000; display: block; }
.free { color: #fff; font-weight: 600; } .sep { color: rgba(255,255,255,.35); } .cat { color: rgba(255,255,255,.75); }
.no { color: rgba(255,255,255,.55); }
.body { margin-top: auto; position: relative; }
h1 { font-family: "Inter Tight"; font-weight: 700; letter-spacing: -.035em; line-height: 1; max-width: 1250px; }
.dot { color: #ff0000; }
.rule { width: 72px; height: 6px; background: #ff0000; border-radius: 3px; margin: 40px 0 28px; }
.sub { font-size: 29px; line-height: 1.38; color: rgba(255,255,255,.68); max-width: 620px;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.foot { margin-top: 56px; display: flex; justify-content: space-between; align-items: center; }
.brand { font-family: "Inter Tight"; font-weight: 700; font-size: 24px; letter-spacing: .08em; }
.site { font-family: "JetBrains Mono"; font-size: 18px; letter-spacing: .14em; color: rgba(255,255,255,.45); text-transform: uppercase; }
</style></head><body><div class="cover">
  <div class="frame"></div>
  <div class="ghost">${n}</div>
  <div class="top"><span class="pill"><i></i><span class="free">Blog</span><span class="sep">·</span><span class="cat">${esc(x.topic)}</span></span><span class="no">anyisrael.com/blog</span></div>
  <div class="body">
    <h1 id="t">${title}</h1>
    <div class="rule"></div>
  </div>
  <div class="foot"><span class="brand">ANIEKAN ISRAEL<span class="dot">.</span></span><span class="site">@an_yisrael</span></div>
</div>
<script>
  // Biggest title that fits in at most 3 lines / 440px.
  const t = document.getElementById('t');
  for (let s = 132; s >= 60; s -= 2) { t.style.fontSize = s + 'px'; if (t.scrollHeight <= 440 && t.scrollWidth <= 1250) break; }
</script></body></html>`;
}

const only = process.argv.slice(2);
const list = only.length ? POSTS.filter((x) => only.includes(x.slug)) : POSTS;

mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(path.join(tmpdir(), 'covers-'));
const browser = await playwright.chromium.launch({ args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
try {
  for (const x of list) {
    const file = path.join(tmp, 'cover.html');
    writeFileSync(file, html(x, POSTS.indexOf(x) + 1));
    await page.goto(`file://${file}`);
    await page.evaluate(() => document.fonts.ready);
    const png = path.join(tmp, 'cover.png');
    await page.screenshot({ path: png });
    const out = path.join(OUT, `${x.slug}.webp`);
    execFileSync('convert', [png, '-quality', '84', '-define', 'webp:method=6', out]);
    process.stdout.write(`${x.slug}\n`);
  }
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`${list.length} covers → ${path.relative(ROOT, OUT)}`);
