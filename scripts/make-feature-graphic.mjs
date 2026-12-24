// Generates the Play Store feature graphic (1024x500) in store/feature-graphic.png.
import sharp from "sharp";
import { mkdir, readFile } from "node:fs/promises";

await mkdir("store", { recursive: true });

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b0618"/>
      <stop offset="1" stop-color="#160a2e"/>
    </linearGradient>
    <radialGradient id="glow1" cx="0.15" cy="0.1" r="0.6">
      <stop offset="0" stop-color="#ff4d8d" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#ff4d8d" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="0.95" cy="1" r="0.6">
      <stop offset="0" stop-color="#38bdf8" stop-opacity="0.4"/>
      <stop offset="1" stop-color="#38bdf8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="txt" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff4d8d"/>
      <stop offset="0.5" stop-color="#a78bfa"/>
      <stop offset="1" stop-color="#38bdf8"/>
    </linearGradient>
    <linearGradient id="bub" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7c3aed"/>
      <stop offset="0.55" stop-color="#ff4d8d"/>
      <stop offset="1" stop-color="#ff8a3d"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#bg)"/>
  <rect width="1024" height="500" fill="url(#glow1)"/>
  <rect width="1024" height="500" fill="url(#glow2)"/>

  <g transform="translate(64 104)">
    <rect x="0" y="-34" width="196" height="44" rx="22" fill="#ffffff" fill-opacity="0.1"/>
    <text x="22" y="-3" font-family="Outfit" font-size="20" font-weight="700" fill="#f5f3ff">Chat Wrapped</text>
    <text x="0" y="96" font-family="Outfit" font-size="76" font-weight="800" fill="url(#txt)">Il Wrapped</text>
    <text x="0" y="182" font-family="Outfit" font-size="76" font-weight="800" fill="#f5f3ff">del tuo gruppo</text>
    <text x="0" y="262" font-family="Outfit" font-size="27" font-weight="500" fill="#b9aee0">Chi scrive di più, chi è il nottambulo,</text>
    <text x="0" y="300" font-family="Outfit" font-size="27" font-weight="500" fill="#b9aee0">chi risponde in fretta. Statistiche</text>
    <text x="0" y="338" font-family="Outfit" font-size="27" font-weight="500" fill="#b9aee0">divertenti e una card da condividere.</text>
  </g>

  <g transform="translate(862 250) rotate(-8)">
    <rect x="-122" y="-122" width="244" height="244" rx="56" fill="url(#bub)"/>
    <g transform="translate(0 0) scale(0.46)">
      <path d="M -140 -46 a56 56 0 0 1 56 -56 h168 a56 56 0 0 1 56 56 v92 a56 56 0 0 1 -56 56 h-144 l-64 52 a10 10 0 0 1 -16 -8 v-44 a56 56 0 0 1 -56 -56 z" fill="#ffffff"/>
      <circle cx="-70" cy="0" r="19" fill="#7c3aed"/>
      <circle cx="0" cy="0" r="19" fill="#ff4d8d"/>
      <circle cx="70" cy="0" r="19" fill="#ff8a3d"/>
    </g>
  </g>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile("store/feature-graphic.png");
await readFile("public/icons/icon-512.png").then((b) => sharp(b).toFile("store/icon-512.png"));
console.log("wrote store/feature-graphic.png and store/icon-512.png");
