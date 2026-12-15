// Recorta o rosto de cada pessoa (public/people/*.webp) para public/people/faces/,
// usado nos avatares pequenos e na cuia. Trocou a foto? Ajuste o recorte aqui.
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const DIR = path.resolve('public/people');
await mkdir(path.join(DIR, 'faces'), { recursive: true });

/** [centro x, centro y, lado], medidos com a foto em 200 px de largura. */
const FACES = {
  ana: [122, 82, 124],
  bigor: [108, 56, 84],
  gabriel: [90, 50, 86],
  gustavo: [103, 68, 100],
  henrique: [106, 80, 130],
  joao: [115, 70, 100],
  julia: [80, 78, 112],
  luiza: [104, 126, 134],
  murilo: [121, 48, 88],
  odair: [97, 90, 146],
  sara: [103, 82, 108],
  thays: [92, 66, 94],
  thiago: [95, 54, 92],
  wesley: [94, 54, 90],
};

for (const [name, [x, y, side]] of Object.entries(FACES)) {
  const file = path.join(DIR, `${name}.webp`);
  const { width, height } = await sharp(file).metadata();
  const k = width / 200;
  const size = Math.round(side * k);
  const start = (center, max) => Math.max(0, Math.min(max - size, Math.round(center * k - size / 2)));
  await sharp(file)
    .extract({ left: start(x, width), top: start(y, height), width: size, height: size })
    .resize(200, 200)
    .webp({ quality: 82 })
    .toFile(path.join(DIR, 'faces', `${name}.webp`));
}
