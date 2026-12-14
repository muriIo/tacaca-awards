// Renderiza os textos animados do vídeo como sequências PNG transparentes
// (video/build/overlays/<cena>/0001.png …), com as fontes e cores do site.
// Rode: node video/render-overlays.mjs [s01 s02 …]   (sem argumentos: todas)
import { chromium } from 'playwright';
import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';

const cfg = JSON.parse(readFileSync('video/edit.json', 'utf8'));
const { fps, width: W, height: H } = cfg;

const b64 = (file) => readFileSync(file).toString('base64');
const font = (pkg, file) =>
  `data:font/woff2;base64,${b64(path.resolve('node_modules/@fontsource', pkg, 'files', file))}`;
const photo = (slug) => `data:image/webp;base64,${b64(`public/people/${slug}.webp`)}`;

const fonts = `
@font-face{font-family:'Cormorant Garamond';font-weight:500;src:url(${font('cormorant-garamond', 'cormorant-garamond-latin-500-normal.woff2')})}
@font-face{font-family:'Cormorant Garamond';font-weight:500;font-style:italic;src:url(${font('cormorant-garamond', 'cormorant-garamond-latin-500-italic.woff2')})}
@font-face{font-family:'Manrope';font-weight:600;src:url(${font('manrope', 'manrope-latin-600-normal.woff2')})}
@font-face{font-family:'Manrope';font-weight:700;src:url(${font('manrope', 'manrope-latin-700-normal.woff2')})}
`;

const star = 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z';
const starSvg = (size, fill = 'none') =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="#D4AF5A" stroke-width="1.1" stroke-linejoin="round"><path d="${star}"/></svg>`;

const base = `${fonts}
*{box-sizing:border-box}
html,body{margin:0;width:${W}px;height:${H}px;background:transparent;overflow:hidden;color:#F4EFE4}
.eb{font:600 30px Manrope;letter-spacing:.34em;text-transform:uppercase;color:#D4AF5A}
.serif{font-family:'Cormorant Garamond';font-weight:500}
.shadow{text-shadow:0 2px 24px rgba(0,0,0,.85),0 0 60px rgba(0,0,0,.6)}
.orn{display:flex;align-items:center;gap:18px;width:460px}.orn span{flex:1;height:2px;background:rgba(212,175,90,.6)}.orn i{width:12px;height:12px;transform:rotate(45deg);background:#D4AF5A}
@keyframes inUp{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
@keyframes out{to{opacity:0}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes pop{0%{opacity:0;transform:scale(.6)}60%{opacity:1;transform:scale(1.06)}100%{opacity:1;transform:scale(1)}}
@keyframes flash{0%{box-shadow:0 0 0 3px #F1DFA6,0 0 60px 10px rgba(241,223,166,.8)}100%{box-shadow:0 0 0 2px rgba(212,175,90,.7),0 0 0 0 rgba(0,0,0,0)}}
`;
// Atalho de animação: anim('inUp', 0.6, 1.2) = entra aos 1.2s durante 0.6s.
const a = (name, dur, delay, ease = 'cubic-bezier(.2,.7,.2,1)') => `${name} ${dur}s ${ease} ${delay}s both`;

// --- Cenas ---------------------------------------------------------------

const opening = () => `<style>${base}
.l{position:absolute;left:90px;right:90px;top:1330px;text-align:center;font:italic 500 72px/1.15 'Cormorant Garamond';text-wrap:balance}
#l1{animation:${a('inUp', 0.9, 0.8)},${a('out', 0.5, 3.9)}}
#l2{animation:${a('inUp', 0.9, 4.5)},${a('out', 0.4, 7.5)}}
#l2 em{color:#E2C06C}
</style>
<div class="l shadow" id="l1">Em 2026, 14 pessoas sobreviveram a mais um ano juntas.</div>
<div class="l shadow" id="l2">Alguém precisa ser <em>premiado</em> por isso.</div>`;

const category = (n, title, dur) => `<style>${base}
.wrap{position:absolute;left:0;right:0;bottom:250px;padding:0 80px;display:flex;flex-direction:column;align-items:center;gap:22px;text-align:center;
  animation:${a('inUp', 0.5, 0.15)},${a('out', 0.3, dur - 0.35)}}
.veil{position:absolute;inset:auto 0 0 0;height:760px;background:linear-gradient(transparent,rgba(12,11,9,.88) 70%);animation:${a('fadeIn', 0.4, 0)},${a('out', 0.3, dur - 0.35)}}
h1{margin:0;font:500 104px/1.02 'Cormorant Garamond';letter-spacing:-.01em;text-wrap:balance}
.rule{width:420px;height:2px;background:#D4AF5A;transform-origin:center;animation:${a('grow', 0.7, 0.4)}}
</style>
<div class="veil"></div>
<div class="wrap shadow">
  <div class="eb">Categoria nº ${String(n).padStart(2, '0')}</div>
  <h1>${title}</h1>
  <div class="rule"></div>
</div>`;

const NOMINEES = [
  ['ana', 'Ana'], ['bigor', 'Bigor'], ['gabriel', 'Gabriel'], ['gustavo', 'Gustavo'],
  ['henrique', 'Henrique'], ['joao', 'João'], ['julia', 'Júlia'], ['luiza', 'Luiza'],
  ['murilo', 'Murilo'], ['odair', 'Odair'], ['sara', 'Sara'], ['thays', 'Thays'],
  ['thiago', 'Thiago'], ['wesley', 'Wesley'],
];

const nominees = () => {
  // Uma foto por batida (a partir da 1ª); o Jooj entra depois de uma batida de pausa.
  const step = cfg.beat, first = cfg.beat;
  const cards = NOMINEES.map(([slug, name], i) => `
    <figure style="animation:${a('pop', 0.45, first + i * step)}">
      <div class="ph" style="background-image:url(${photo(slug)});animation:${a('flash', 0.6, first + i * step)}"></div>
      <figcaption>${name}</figcaption>
    </figure>`).join('');
  const jooj = first + (NOMINEES.length + 1) * step;
  return `<style>${base}
body{background:radial-gradient(ellipse 80% 45% at 50% 0%,rgba(212,175,90,.25),rgba(12,11,9,0) 70%),#0C0B09;
  box-shadow:inset 0 0 0 28px #0C0B09,inset 0 0 0 30px rgba(212,175,90,.45)}
header{position:absolute;top:130px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:14px;animation:${a('inUp', 0.6, 0.05)}}
header h1{margin:0;font:500 112px/1 'Cormorant Garamond'}
header h1 em{color:#E2C06C}
.grid{position:absolute;top:400px;left:64px;right:64px;display:flex;flex-wrap:wrap;justify-content:center;gap:26px 24px}
figure{margin:0;width:220px;display:flex;flex-direction:column;align-items:center;gap:12px}
.ph{width:220px;height:262px;border-radius:8px;background-size:cover;background-position:center top;box-shadow:0 0 0 2px rgba(212,175,90,.7)}
figcaption{font:700 26px Manrope;letter-spacing:.12em;text-transform:uppercase;color:#F4EFE4}
figure.guest .ph{box-shadow:0 0 0 2px #E08A6B}
figure.guest figcaption{color:#F2B8A2}
.tag{font:600 18px Manrope;letter-spacing:.16em;white-space:nowrap;text-transform:uppercase;color:#E08A6B;margin-top:-6px}
</style>
<header><div class="eb">Os indicados</div><h1>14 nomes, <em>15 categorias</em></h1></header>
<div class="grid">${cards}
  <figure class="guest" style="animation:${a('pop', 0.45, jooj)}">
    <div class="ph" style="background-image:url(${photo('jooj')});animation:${a('flash', 0.6, jooj)}"></div>
    <figcaption>Jooj</figcaption><div class="tag">Convidado especial</div>
  </figure>
</div>`;
};

const finale = (qrSvg, host) => `<style>${base}
.top{position:absolute;top:190px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:26px}
.top > *{animation:${a('inUp', 0.8, 0.3)}}
.top h1{margin:0;font:500 190px/.95 'Cormorant Garamond';letter-spacing:-.01em;text-align:center;animation-delay:.55s}
.top h1 em{color:#E2C06C}
.top .orn{animation-delay:.8s}
.dim{position:absolute;inset:0;background:rgba(12,11,9,.78);animation:${a('fadeIn', 0.8, 3.6)}}
.cta{position:absolute;top:960px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:30px;animation:${a('inUp', 0.8, 3.9)}}
.cta h2{margin:0;font:italic 500 84px/1 'Cormorant Garamond';color:#F1DFA6}
.qr{width:460px;height:460px;padding:22px;border-radius:22px;background:#F4EFE4;box-shadow:0 0 0 3px #D4AF5A,0 30px 80px rgba(0,0,0,.6)}
.qr svg{display:block;width:100%;height:100%}
.url{font:700 40px Manrope;letter-spacing:.02em;color:#F4EFE4}
.when{font:600 28px Manrope;letter-spacing:.22em;text-transform:uppercase;color:#D4AF5A;text-align:center;line-height:1.7}
</style>
<div class="dim"></div>
<div class="top shadow">
  ${starSvg(78)}
  <div class="eb">Cerimônia de premiação · 2026</div>
  <h1>Tacacá<br><em>Awards</em></h1>
  <div class="orn"><span></span><i></i><span></span></div>
</div>
<div class="cta shadow">
  <h2>A votação está aberta</h2>
  <div class="qr">${qrSvg}</div>
  <div class="url">${host}</div>
  <div class="when">Vote até 16/12 às 20h<br>Premiação 20/12 às 14h</div>
</div>`;

// --- Render ----------------------------------------------------------------

const qrSvg = await QRCode.toString(cfg.url, {
  type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0C0B09', light: '#F4EFE4' },
});
const host = new URL(cfg.url).host;
const dur = Object.fromEntries(cfg.segments.map((s) => [s.id, s.dur]));

const scenes = {
  s01: opening(),
  s02: category(1, 'O mais romântico<br>do ano', dur.s02),
  s03: category(13, 'O mais<br>cachaceiro', dur.s03),
  s04: category(3, 'O mais<br>fura-rolê', dur.s04),
  s05: category(11, 'O mais provável<br>de ser preso', dur.s05),
  s06: category(2, 'Calouro<br>do ano', dur.s06),
  s07: nominees(),
  s08: finale(qrSvg, host),
};

const only = process.argv.slice(2);
// CDP_URL usa um Chrome já aberto (como em scripts/make-og.mjs).
const browser = process.env.CDP_URL
  ? await chromium.connectOverCDP(process.env.CDP_URL)
  : await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();

for (const seg of cfg.segments) {
  if (only.length && !only.includes(seg.id)) continue;
  const html = scenes[seg.id];
  if (!html) continue;
  const dir = `video/build/overlays/${seg.id}`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"></head><body>${html}</body></html>`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const frames = Math.round((seg.dur + (seg.hold ?? 0)) * fps);
  for (let f = 0; f < frames; f++) {
    const ms = (f / fps) * 1000;
    await page.evaluate((t) => {
      for (const an of document.getAnimations()) { an.pause(); an.currentTime = t; }
    }, ms);
    await page.screenshot({ path: `${dir}/${String(f + 1).padStart(4, '0')}.png`, omitBackground: true });
  }
  console.log(`${seg.id}: ${frames} quadros`);
}
await browser.close();
