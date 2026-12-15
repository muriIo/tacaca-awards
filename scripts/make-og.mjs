// Gera public/og.png (prévia de link 1200x630) e public/apple-touch-icon.png
// renderizando HTML com as mesmas fontes do site. Rode: node scripts/make-og.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// Fontes embutidas em base64: funciona também com um Chrome remoto (CDP_URL).
const font = (pkg, file) =>
  `data:font/woff2;base64,${readFileSync(path.resolve('node_modules/@fontsource', pkg, 'files', file)).toString('base64')}`;

const fonts = `
@font-face{font-family:'Cormorant Garamond';font-weight:500;src:url(${font('cormorant-garamond', 'cormorant-garamond-latin-500-normal.woff2')})}
@font-face{font-family:'Cormorant Garamond';font-weight:500;font-style:italic;src:url(${font('cormorant-garamond', 'cormorant-garamond-latin-500-italic.woff2')})}
@font-face{font-family:'Manrope';font-weight:600;src:url(${font('manrope', 'manrope-latin-600-normal.woff2')})}
`;
const star = 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z';

const og = `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}
html,body{margin:0;width:1200px;height:630px;background:#0C0B09}
body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;color:#F4EFE4;
background:radial-gradient(ellipse 70% 60% at 50% -10%,rgba(212,175,90,.22),rgba(12,11,9,0) 70%),#0C0B09;
box-shadow:inset 0 0 0 18px #0C0B09,inset 0 0 0 19px rgba(212,175,90,.5)}
.e{font:600 20px Manrope;letter-spacing:.34em;text-transform:uppercase;color:#C9A54C}
h1{margin:0;font:500 150px/0.95 'Cormorant Garamond';letter-spacing:-.01em}
h1 em{font-style:italic;color:#E2C06C}
.o{display:flex;align-items:center;gap:16px;width:420px}.o span{flex:1;height:1px;background:rgba(212,175,90,.45)}.o i{width:8px;height:8px;transform:rotate(45deg);background:#D4AF5A}
p{margin:0;font:italic 500 38px 'Cormorant Garamond';color:#D8C79A}
</style></head><body>
<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#D4AF5A" stroke-width="1.1" stroke-linejoin="round"><path d="${star}"/></svg>
<div class="e">Cerimônia de premiação · 2026</div>
<h1>Tacacá <em>Awards</em></h1>
<div class="o"><span></span><i></i><span></span></div>
<p>Os envelopes abrem em 20/12, às 14h</p>
</body></html>`;

const icon = `<!doctype html><html><head><style>html,body{margin:0;width:180px;height:180px;background:#0C0B09}
body{display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 30%,#2a2217,#0C0B09 70%)}</style></head>
<body><svg width="120" height="120" viewBox="0 0 24 24"><path d="${star}" fill="#D4AF5A"/></svg></body></html>`;

// CDP_URL=http://127.0.0.1:9333 usa um Chrome já aberto com --remote-debugging-port
// (ex.: o Chrome do Windows a partir do WSL).
const browser = process.env.CDP_URL
  ? await chromium.connectOverCDP(process.env.CDP_URL)
  : await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const context = await browser.newContext({ viewport: { width: 1200, height: 630 } });
const page = await context.newPage();
await page.setContent(og, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.png' });
await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(icon);
await page.screenshot({ path: 'public/apple-touch-icon.png' });
await context.close();
await browser.close();
console.log('public/og.png e public/apple-touch-icon.png gerados');
