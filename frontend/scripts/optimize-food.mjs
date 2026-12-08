import sharp from "sharp";
import { stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// Keep original generated PNGs; create transparent WebP delivery assets.
for (const name of ["artisan-pizza", "artisan-burger"]) {
  const source = new URL(`../public/food/${name}.png`, import.meta.url);
  const destination = new URL(`../public/food/${name}.webp`, import.meta.url);
  await sharp(fileURLToPath(source))
    .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 87, alphaQuality: 100, effort: 6 })
    .toFile(fileURLToPath(destination));
  console.log(
    `${name}: ${Math.round((await stat(destination)).size / 1024)} KiB WebP`,
  );
}
