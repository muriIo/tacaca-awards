// Converte as fotos originais (people-awards/*.png) para WebP leves em public/people/.
import { readdir, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = path.resolve('people-awards');
const OUT = path.resolve('public/people');
await mkdir(OUT, { recursive: true });

for (const file of (await readdir(SRC)).filter((f) => f.endsWith('.png'))) {
  const out = path.join(OUT, file.replace(/\.png$/, '.webp'));
  await sharp(path.join(SRC, file))
    .resize({ width: 400, withoutEnlargement: true })
    .webp({ quality: 78, effort: 6 })
    .toFile(out);
  const { size } = await stat(out);
  console.log(`${file} -> ${path.basename(out)} (${Math.round(size / 1024)} KB)`);
}
