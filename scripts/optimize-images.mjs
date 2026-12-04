// Converte as fotos originais (people-awards/*.png|jpg|jpeg) para WebP leves em public/people/.
import { readdir, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = path.resolve('people-awards');
const OUT = path.resolve('public/people');
await mkdir(OUT, { recursive: true });

for (const file of (await readdir(SRC)).filter((f) => /\.(png|jpe?g)$/i.test(f))) {
  const out = path.join(OUT, file.replace(/\.(png|jpe?g)$/i, '.webp'));
  await sharp(path.join(SRC, file))
    .resize({ width: 400, withoutEnlargement: true })
    .webp({ quality: 78, effort: 6 })
    .toFile(out);
  const { size } = await stat(out);
  console.log(`${file} -> ${path.basename(out)} (${Math.round(size / 1024)} KB)`);
}

// Recortes extras: só o rosto, para avatares pequenos.
const FACES = { 'jooj.jpeg': { left: 470, top: 360, width: 300, height: 300 } };
for (const [file, area] of Object.entries(FACES)) {
  const out = path.join(OUT, file.replace(/\.(png|jpe?g)$/i, '-face.webp'));
  await sharp(path.join(SRC, file)).extract(area).resize(160).webp({ quality: 80, effort: 6 }).toFile(out);
  const { size } = await stat(out);
  console.log(`${file} -> ${path.basename(out)} (${Math.round(size / 1024)} KB)`);
}
