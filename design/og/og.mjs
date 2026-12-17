// Renders case-study share images (1200×630) into public/og/ from src/content/work/*.md.
// Needs playwright-core and Google Chrome: `node design/og/og.mjs [slug ...]` (no slugs = all).
import { chromium } from 'playwright-core';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const root = process.cwd();
const only = process.argv.slice(2);
const fm = (f) => Object.fromEntries([...readFileSync(f, 'utf8').matchAll(/^(title|client): (.+)$/gm)].map((m) => [m[1], m[2]]));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const mark = '<svg width="34" height="34" viewBox="0 0 64 64" style="vertical-align:-7px;margin-right:12px"><path d="M12 52V28a10 10 0 0 1 20 0v24M32 28a10 10 0 0 1 20 0v10" fill="none" stroke="#18212B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="52" cy="51" r="5.5" fill="#2F5BFF"/></svg>';
const page = (title, sub) => `<!doctype html><html><head><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700..800&family=Public+Sans:wght@500&display=block" rel="stylesheet">
<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#E8EDF1;color:#18212B;font-family:'Public Sans';display:grid;align-items:center;padding:64px 72px;position:relative}
h1{font-family:'Bricolage Grotesque';font-weight:800;font-size:72px;line-height:1;letter-spacing:-.03em;max-width:960px}p{font-size:28px;color:#5E6B78;margin-top:28px}
.mark{position:absolute;left:72px;bottom:52px;font:700 26px 'Bricolage Grotesque'}.url{position:absolute;right:72px;bottom:56px;font-size:22px;color:#2448D8}.dot{position:absolute;right:72px;top:64px;width:28px;height:28px;border-radius:50%;background:#2F5BFF}</style></head>
<body><div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><span class="dot"></span><span class="mark">${mark}Mark Cacay</span><span class="url">markcacay.pages.dev</span></body></html>`;
const dir = join(root, 'src/content/work');
const slugs = readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)).filter((s) => !only.length || only.includes(s));
const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await (await b.newContext({ viewport: { width: 1200, height: 630 } })).newPage();
for (const s of slugs) {
  const d = fm(join(dir, `${s}.md`));
  await p.setContent(page(d.title, `Case study · ${d.client}`), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(root, 'public/og', `work-${s}.png`) }); console.log('ok', s);
}
await b.close();
