// Draws the downloadable 1080x1920 share card on a canvas.

import { formatNumber, formatPeriod } from "./stats.js";

const W = 1080;
const H = 1920;
const FONT = '"Outfit", "Inter", "Segoe UI", system-ui, -apple-system, sans-serif';

const ROW_GRADIENTS = [
  ["#ff4d8d", "#ff8a3d"],
  ["#8b5cf6", "#38bdf8"],
  ["#22c55e", "#a3e635"],
  ["#f59e0b", "#fde047"],
  ["#ec4899", "#a855f7"],
];

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function fit(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + "…").width > maxWidth) t = t.slice(0, -1);
  return t.trimEnd() + "…";
}

function wrapWords(ctx, text, maxWidth) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width <= maxWidth || !line) line = test;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function buildShareCanvas(stats) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#1a0933");
  bg.addColorStop(0.45, "#3b0f5e");
  bg.addColorStop(1, "#0b1035");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  glow(980, 140, 560, "rgba(255,77,141,0.38)");
  glow(80, 720, 620, "rgba(56,189,248,0.20)");
  glow(900, 1560, 640, "rgba(251,191,36,0.22)");

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Header
  ctx.font = `800 36px ${FONT}`;
  ctx.fillStyle = "#fbbf24";
  if ("letterSpacing" in ctx) ctx.letterSpacing = "10px";
  ctx.fillText("CHAT WRAPPED", W / 2 + 5, 148);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

  // "Il Wrapped di"
  ctx.font = `600 34px ${FONT}`;
  ctx.fillStyle = "rgba(255,255,255,0.78)";
  ctx.fillText("Il Wrapped di", W / 2, 246);

  // Group name (up to 2 lines, shrink to fit)
  let size = 84;
  let lines;
  for (;;) {
    ctx.font = `900 ${size}px ${FONT}`;
    lines = wrapWords(ctx, stats.groupName, 920).slice(0, 2);
    const tooWide = lines.some((l) => ctx.measureText(l).width > 920);
    if ((lines.length <= 2 && !tooWide) || size <= 40) break;
    size -= 6;
  }
  ctx.fillStyle = "#ffffff";
  lines = lines.map((l) => fit(ctx, l, 920));
  const nameBase = 336;
  lines.forEach((line, i) => ctx.fillText(line, W / 2, nameBase + i * size * 1.06));
  const lastBase = nameBase + (lines.length - 1) * size * 1.06;

  // Period
  ctx.font = `500 30px ${FONT}`;
  ctx.fillStyle = "rgba(196,181,253,0.95)";
  ctx.fillText(fit(ctx, formatPeriod(stats.firstDate, stats.lastDate), 900), W / 2, lastBase + 62);

  // Total messages
  const totalText = formatNumber(stats.totalMessages);
  ctx.font = `900 190px ${FONT}`;
  const tw = ctx.measureText(totalText).width;
  const tg = ctx.createLinearGradient(W / 2 - tw / 2, 0, W / 2 + tw / 2, 0);
  tg.addColorStop(0, "#ff6b9d");
  tg.addColorStop(0.5, "#ffb03d");
  tg.addColorStop(1, "#fde047");
  ctx.fillStyle = tg;
  ctx.fillText(totalText, W / 2, 700);
  ctx.font = `600 44px ${FONT}`;
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillText("messaggi", W / 2, 766);

  // Ranking (top 5)
  const rows = stats.participants.slice(0, 5);
  const maxCount = rows[0]?.messages || 1;
  rows.forEach((u, i) => {
    const y = 824 + i * 106;
    roundRect(ctx, 88, y, 904, 90, 28);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fill();

    const w = Math.max(76, 904 * (u.messages / maxCount));
    const grad = ctx.createLinearGradient(88, 0, 88 + w, 0);
    grad.addColorStop(0, ROW_GRADIENTS[i % ROW_GRADIENTS.length][0]);
    grad.addColorStop(1, ROW_GRADIENTS[i % ROW_GRADIENTS.length][1]);
    roundRect(ctx, 88, y, w, 90, 28);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.font = `800 38px ${FONT}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "right";
    const countText = formatNumber(u.messages);
    ctx.fillText(countText, 962, y + 58);
    const cw = ctx.measureText(countText).width;

    ctx.textAlign = "left";
    const label = `${i === 0 ? "👑 " : ""}${u.name}`;
    ctx.fillText(fit(ctx, label, 962 - cw - 34 - 118), 118, y + 58);
  });

  // Pills 2x2
  const p = stats.participants;
  const nightW = [...p].sort((a, b) => b.night - a.night || b.messages - a.messages)[0];
  const fastW = p
    .filter((x) => x.medianReplyMs != null)
    .sort((a, b) => a.medianReplyMs - b.medianReplyMs)[0];
  const topWord = stats.topWords[0];
  const topEmoji = stats.topEmojis[0];

  const pills = [
    ["🌙 NOTTAMBULO", nightW && nightW.night > 0 ? nightW.name : "Nessuno"],
    ["⚡ PIÙ VELOCE", fastW ? fastW.name : "—"],
    ["💬 PAROLA TOP", topWord ? `“${topWord.word}”` : "—"],
    ["😂 EMOJI TOP", topEmoji ? `${topEmoji.emoji} ×${formatNumber(topEmoji.count)}` : "—"],
  ];

  const pw = 440;
  const ph = 160;
  const gapX = 24;
  const gapY = 20;
  const x0 = 88;
  const y0 = 1380;

  pills.forEach(([label, value], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = x0 + col * (pw + gapX);
    const y = y0 + row * (ph + gapY);
    roundRect(ctx, x, y, pw, ph, 28);
    ctx.fillStyle = "rgba(255,255,255,0.09)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.font = `700 26px ${FONT}`;
    ctx.fillStyle = "rgba(255,255,255,0.62)";
    ctx.fillText(label, x + 30, y + 56);
    ctx.font = `800 42px ${FONT}`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(fit(ctx, value, pw - 60), x + 30, y + 116);
  });

  // Footer
  ctx.textAlign = "center";
  ctx.font = `500 30px ${FONT}`;
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fillText("Fatto con ❤️ per il tuo gruppo", W / 2, 1832);

  return canvas;
}
