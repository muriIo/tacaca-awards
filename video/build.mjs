// Monta o vídeo final: clipes do Veo + textos (video/build/overlays) + música.
// Rode antes: node video/render-overlays.mjs
// Depois:     node video/build.mjs   → video/out/tacaca-awards-teaser.mp4
// Clipe que ainda não existe vira um fundo provisório, para ver o ritmo.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const cfg = JSON.parse(readFileSync('video/edit.json', 'utf8'));
const { fps, width: W, height: H } = cfg;
mkdirSync('video/build/seg', { recursive: true });
mkdirSync('video/out', { recursive: true });

const ff = (args) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`ffmpeg falhou: ffmpeg ${args.join(' ')}`);
};
const hasAudio = (file) =>
  spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', file])
    .stdout.toString().trim() !== '';

const vOut = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps)];
const aOut = ['-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2'];

let t = 0;
let musicAt = null;
const list = [];

for (const seg of cfg.segments) {
  const total = seg.dur + (seg.hold ?? 0);
  const overlay = `video/build/overlays/${seg.id}/%04d.png`;
  if (!existsSync(`video/build/overlays/${seg.id}/0001.png`)) throw new Error(`Falta o texto de ${seg.id}: rode node video/render-overlays.mjs`);
  const real = seg.clip && existsSync(seg.clip);
  if (seg.clip && !real) console.warn(`! ${seg.clip} ainda não existe: usando fundo provisório`);

  const inputs = real
    ? ['-ss', String(seg.in), '-t', String(seg.dur), '-i', seg.clip]
    : ['-f', 'lavfi', '-t', String(total), '-i', `color=c=0x2a2217:s=${W}x${H}:r=${fps}`];
  inputs.push('-framerate', String(fps), '-i', overlay);
  const clipAudio = real && hasAudio(seg.clip);
  if (!clipAudio) inputs.push('-f', 'lavfi', '-t', String(total), '-i', 'anullsrc=r=48000:cl=stereo');

  const hold = seg.hold ? `,tpad=stop_mode=clone:stop_duration=${seg.hold}` : '';
  const sfxVol = seg.sfx ?? (seg.music ? cfg.sfxVolumeUnderMusic : 1);
  const filter = [
    `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},setsar=1,fps=${fps}${hold},trim=duration=${total},setpts=PTS-STARTPTS[bg]`,
    `[1:v]format=rgba[ov]`,
    `[bg][ov]overlay=0:0:eof_action=pass,format=yuv420p[v]`,
    `[${clipAudio ? '0:a' : '2:a'}]aresample=48000,volume=${sfxVol},apad,atrim=duration=${total},afade=t=out:st=${Math.max(0, total - 0.08)}:d=0.08[a]`,
  ].join(';');

  const out = `video/build/seg/${seg.id}.mp4`;
  ff([...inputs, '-filter_complex', filter, '-map', '[v]', '-map', '[a]', ...vOut, ...aOut, '-t', String(total), out]);
  list.push(`file '${seg.id}.mp4'`);
  if (seg.music && musicAt === null) musicAt = t;
  t += total;
  console.log(`${seg.id}: ${total}s ${real ? '' : '(provisório)'}`);
}

writeFileSync('video/build/seg/list.txt', list.join('\n') + '\n');
const joined = 'video/build/joined.mp4';
ff(['-f', 'concat', '-safe', '0', '-i', 'video/build/seg/list.txt', '-c', 'copy', joined]);

const final = 'video/out/tacaca-awards-teaser.mp4';
const m = cfg.music;
if (m?.file && existsSync(m.file) && musicAt !== null) {
  // Música corrida (m.start→m.end) a partir do 1º corte com música; em m.end entra o loop só do grave até o fim.
  // Na emenda, a música segue por m.xfade segundos sumindo enquanto o loop filtrado aparece (soa como o filtro fechando).
  const songLen = m.end - m.start;
  const loopAt = musicAt + songLen;
  const loopDur = t - loopAt;
  const L = m.loop;
  const xf = m.xfade ?? 0.06;
  const ms = (s) => Math.round(s * 1000);
  const filter = [
    `[1:a]asplit=2[s1][s2]`,
    `[s1]atrim=start=${m.start}:end=${m.end + xf},asetpts=PTS-STARTPTS,aresample=48000,volume=${m.volume},afade=t=in:d=0.02,afade=t=out:st=${songLen}:d=${xf}:curve=qsin,adelay=${ms(musicAt)}|${ms(musicAt)}[song]`,
    `[s2]atrim=start=${L.start}:duration=${L.len},asetpts=PTS-STARTPTS,aresample=48000,${L.lowpass ? `lowpass=f=${L.lowpass},lowpass=f=${L.lowpass},` : ''}afade=t=in:d=0.006,afade=t=out:st=${L.len - 0.006}:d=0.006,` +
      `aloop=loop=-1:size=${Math.round(L.len * 48000)},atrim=duration=${loopDur},${L.rampFrom != null ? `volume='${L.rampFrom}+(${L.volume}-${L.rampFrom})*min(1,t/${L.ramp})':eval=frame` : `volume=${L.volume}`},afade=t=in:d=${xf}:curve=qsin,afade=t=out:st=${loopDur - m.fadeOut}:d=${m.fadeOut},adelay=${ms(loopAt)}|${ms(loopAt)}[loop]`,
    `[0:a][song][loop]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95[a]`,
  ].join(';');
  ff(['-i', joined, '-i', m.file, '-filter_complex', filter, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', ...aOut, '-movflags', '+faststart', final]);
  console.log(`música ${musicAt}s→${loopAt.toFixed(2)}s, loop do grave até ${t.toFixed(2)}s`);
} else {
  console.warn(`! Sem música (${m?.file} não existe): saindo só com o som dos clipes`);
  ff(['-i', joined, '-c', 'copy', '-movflags', '+faststart', final]);
}
console.log(`\n${final}: ${t.toFixed(1)}s`);
