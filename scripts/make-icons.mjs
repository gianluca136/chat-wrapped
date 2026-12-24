// Generates the PWA/Play Store icons from public/icons/icon.svg.
import sharp from "sharp";

const SRC = "public/icons/icon.svg";
const out = [
  { name: "icon-192.png", size: 192 },
  { name: "icon-512.png", size: 512 },
];

for (const { name, size } of out) {
  await sharp(SRC, { density: 384 })
    .resize(size, size)
    .png({ compressionLevel: 9, palette: true, quality: 95, effort: 10 })
    .toFile(`public/icons/${name}`);
  console.log("wrote", name, size);
}
