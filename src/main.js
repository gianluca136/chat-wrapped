import { parseChat } from "./parse.js";
import {
  buildStats,
  formatNumber,
  formatReply,
  formatGap,
  formatPeriod,
  formatDayLong,
  formatHourRange,
} from "./stats.js";
import { buildCards } from "./cards.js";
import { buildShareCanvas } from "./share.js";

const $ = (sel) => document.querySelector(sel);

const landing = $("#landing");
const storyWrap = $("#story");
const storyEl = $("#storyCard");
const cardBody = $("#cardBody");
const progressEl = $("#progress");
const prevBtn = $("#prevBtn");
const nextBtn = $("#nextBtn");
const stepLabel = $("#stepLabel");
const restartBtn = $("#restartBtn");
const fileInput = $("#fileInput");
const uploadBtn = $("#uploadBtn");
const sampleBtn = $("#sampleBtn");
const errorEl = $("#error");
const groupInput = $("#groupName");
const dropPanel = $("#dropPanel");

const state = { stats: null, cards: [], index: 0 };

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function truncate(text, max = 240) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.hidden = false;
}

function slugify(s) {
  return (
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "gruppo"
  );
}

function fileName() {
  return `chat-wrapped-${slugify(state.stats.groupName)}.png`;
}

/* ---------- Card HTML ---------- */

function cardHtml(card, s) {
  const g = esc(s.groupName);

  switch (card.kind) {
    case "cover": {
      return `<div class="card-inner cover">
        <div class="kicker">✨ Chat Wrapped</div>
        <div class="cover-emoji" aria-hidden="true">💬</div>
        <p class="small-label">Il Wrapped di</p>
        <h2 class="group-name">${g}</h2>
        <p class="period">${esc(formatPeriod(s.firstDate, s.lastDate))}</p>
        <div class="big-number">${formatNumber(s.totalMessages)}</div>
        <p class="under-number">messaggi</p>
        <p class="hint">Scorri per scoprire i protagonisti del gruppo 👉</p>
      </div>`;
    }

    case "ranking": {
      const top = card.winner;
      if (!top) return `<div class="card-inner"><div class="kicker">👑 Chi scrive di più</div><h3 class="card-title">Nessun messaggio trovato</h3></div>`;
      const bars = card.bars
        .map(
          (u) => `<div class="bar-row">
            <span class="bar-name">${esc(u.name)}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.max(6, Math.round((u.messages / top.messages) * 100))}%"></div></div>
            <span class="bar-val">${formatNumber(u.messages)}</span>
          </div>`,
        )
        .join("");
      return `<div class="card-inner">
        <div class="kicker">👑 Chi scrive di più</div>
        <h3 class="card-title">Il chiacchierone del gruppo è...</h3>
        <div class="winner-name">${esc(top.name)}</div>
        <p class="card-sub">${formatNumber(top.messages)} messaggi · il ${String(top.share).replace(".", ",")}% di tutta la chat</p>
        <div class="bars">${bars}</div>
      </div>`;
    }

    case "night": {
      const w = card.winner;
      const zero = !w || w.night === 0;
      return `<div class="card-inner">
        <div class="kicker">🌙 Il nottambulo</div>
        <h3 class="card-title">Mentre gli altri dormono...</h3>
        <div class="winner-name">${zero ? "Nessuno 😴" : esc(w.name)}</div>
        <p class="card-sub">${
          zero
            ? "In questo gruppo dormono tutti: zero messaggi tra le 23 e le 6."
            : `${formatNumber(w.night)} messaggi tra le 23:00 e le 6:00. Il buio è il suo regno.`
        }</p>
      </div>`;
    }

    case "fast": {
      const w = card.winner;
      return `<div class="card-inner">
        <div class="kicker">⚡ Il fulmine</div>
        <h3 class="card-title">Risponde prima che tu finisca di scrivere...</h3>
        <div class="winner-name">${w ? esc(w.name) : "—"}</div>
        <p class="card-sub">${
          w
            ? `Tempo di risposta mediano: <strong>${formatReply(w.medianReplyMs)}</strong>.`
            : "Servono più messaggi per calcolare chi risponde prima."
        }</p>
        <p class="fine-print">Tempo mediano tra un messaggio altrui e la sua risposta (entro 6 ore).</p>
      </div>`;
    }

    case "writer": {
      const w = card.winner;
      const hasText = w && w.longestMessage.words > 0;
      return `<div class="card-inner">
        <div class="kicker">✍️ Il romanziere</div>
        <h3 class="card-title">Il messaggio più lungo della chat</h3>
        <div class="winner-name">${w ? esc(w.name) : "—"}</div>
        ${
          hasText
            ? `<blockquote class="quote">${esc(truncate(w.longestMessage.text))}</blockquote>
               <p class="quote-by">— ${esc(w.name)} · ${formatNumber(w.longestMessage.words)} parole</p>`
            : `<p class="card-sub">Solo media e sticker: qui nessuno scrive romanzi.</p>`
        }
      </div>`;
    }

    case "words": {
      const word = card.stats.topWords[0];
      const emoji = card.stats.topEmojis[0];
      return `<div class="card-inner">
        <div class="kicker">💬 Il vocabolario del gruppo</div>
        <h3 class="card-title">La parola più usata</h3>
        <div class="giant-word">${word ? "“" + esc(word.word) + "”" : "—"}</div>
        <p class="card-sub">${
          word ? `Detta ${formatNumber(word.count)} volt${word.count === 1 ? "a" : "e"}` : "Nessuna parola in classifica"
        }</p>
        <div class="emoji-block">
          <p class="small-label">Emoji regina</p>
          <div class="emoji-giant">${emoji ? esc(emoji.emoji) : "🙂"}</div>
          <p class="card-sub">${
            emoji ? `Usata ${formatNumber(emoji.count)} volt${emoji.count === 1 ? "a" : "e"}` : ""
          }</p>
        </div>
      </div>`;
    }

    case "media": {
      const w = card.winner;
      const zero = !w || w.media === 0;
      return `<div class="card-inner">
        <div class="kicker">🖼️ Re/Regina di sticker e media</div>
        <h3 class="card-title">Non parla: manda...</h3>
        <div class="winner-name">${zero ? "Nessun media" : esc(w.name)}</div>
        <p class="card-sub">${
          zero
            ? "Solo parole: questa chat è un romanzo."
            : `${formatNumber(w.media)} media inviati, di cui ${formatNumber(w.stickers)} sticker.`
        }</p>
      </div>`;
    }

    case "moments": {
      const st = card.stats;
      const facts = [
        [
          "🗓️",
          "Giorno più attivo",
          formatDayLong(st.busiestDay?.date),
          st.busiestDay ? `${formatNumber(st.busiestDay.count)} messaggi` : "",
        ],
        [
          "🕘",
          "Ora di punta",
          formatHourRange(st.busiestHour.hour),
          `${formatNumber(st.busiestHour.count)} messaggi in un'ora sola`,
        ],
        [
          "🤐",
          "Silenzio più lungo",
          st.longestSilence.ms > 0 ? formatGap(st.longestSilence.ms) : "—",
          st.longestSilence.ms > 0 ? `tra ${esc(st.longestSilence.from)} e ${esc(st.longestSilence.to)}` : "",
        ],
        [
          "💥",
          "Raffica record",
          st.streak.name ? `${esc(st.streak.name)} · ${st.streak.count} di fila` : "—",
          "messaggi consecutivi senza risposta",
        ],
      ];
      const rows = facts
        .map(
          ([emoji, label, value, note]) => `<div class="fact">
            <span class="fact-emoji" aria-hidden="true">${emoji}</span>
            <div>
              <div class="fact-label">${label}</div>
              <div class="fact-value">${value}</div>
              ${note ? `<div class="fact-note">${note}</div>` : ""}
            </div>
          </div>`,
        )
        .join("");
      return `<div class="card-inner">
        <div class="kicker">🔥 I momenti clou</div>
        <h3 class="card-title">La chat in numeri</h3>
        <div class="facts">${rows}</div>
      </div>`;
    }

    case "final":
      return `<div class="card-inner final">
        <div class="kicker">🎁 Il riepilogo</div>
        <h3 class="card-title">Il tuo Chat Wrapped è pronto</h3>
        <div class="share-frame" id="shareFrame"></div>
        <div class="final-actions">
          <button class="btn primary" id="downloadBtn" type="button">⬇️ Scarica l'immagine</button>
          <button class="btn ghost icon-btn" id="shareBtn" type="button" title="Condividi" aria-label="Condividi">📤</button>
        </div>
      </div>`;

    default:
      return "";
  }
}

/* ---------- Share image ---------- */

function downloadBlob(blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName();
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function mountShare() {
  const frame = document.getElementById("shareFrame");
  if (!frame) return;
  const canvas = buildShareCanvas(state.stats);
  frame.appendChild(canvas);

  const dl = document.getElementById("downloadBtn");
  dl.addEventListener("click", async () => {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (blob) downloadBlob(blob);
  });

  document.getElementById("shareBtn").addEventListener("click", async () => {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return;
    const file = new File([blob], fileName(), { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "Chat Wrapped",
          text: `Il Wrapped di ${state.stats.groupName}`,
        });
      } catch (err) {
        if (err?.name !== "AbortError") console.error(err);
      }
    } else {
      downloadBlob(blob);
    }
  });
}

/* ---------- Story navigation ---------- */

function updateProgress() {
  [...progressEl.children].forEach((seg, i) => {
    seg.classList.toggle("done", i <= state.index);
    seg.classList.toggle("active", i === state.index);
  });
}

function renderCard() {
  const card = state.cards[state.index];
  storyEl.dataset.accent = card.accent || "violet";

  cardBody.classList.remove("anim");
  void cardBody.offsetWidth;
  cardBody.classList.toggle("final-mode", card.kind === "final");
  cardBody.innerHTML = cardHtml(card, state.stats);
  cardBody.classList.add("anim");

  updateProgress();
  stepLabel.textContent = `${state.index + 1} / ${state.cards.length}`;
  prevBtn.disabled = state.index === 0;
  prevBtn.style.visibility = state.index === 0 ? "hidden" : "visible";
  nextBtn.style.visibility = state.index === state.cards.length - 1 ? "hidden" : "visible";

  if (card.kind === "final") mountShare();
}

function goTo(i) {
  if (!state.cards.length) return;
  const next = Math.max(0, Math.min(state.cards.length - 1, i));
  if (next === state.index) return;
  state.index = next;
  renderCard();
}

function startFromText(text, name) {
  errorEl.hidden = true;
  const parsed = parseChat(text);
  const real = parsed.filter((m) => !m.system && m.sender);
  if (!real.length) {
    showError("Non riesco a leggere questa chat. Esportala da WhatsApp come file .txt (senza media) e riprova.");
    return;
  }
  const groupName = (name || "").trim() || "Il tuo gruppo";
  state.stats = buildStats(parsed, groupName);
  state.cards = buildCards(state.stats);
  state.index = 0;

  progressEl.innerHTML = state.cards.map(() => '<span class="seg"></span>').join("");

  landing.hidden = true;
  storyWrap.hidden = false;
  renderCard();
  window.scrollTo({ top: 0 });
}

function resetToLanding() {
  storyWrap.hidden = true;
  landing.hidden = false;
  cardBody.innerHTML = "";
  state.stats = null;
  state.cards = [];
  state.index = 0;
}

/* ---------- Events ---------- */

async function handleFile(file) {
  if (!file) return;
  errorEl.hidden = true;
  if (/\.zip$/i.test(file.name || "")) {
    showError("Questo è un file .zip (con foto e audio). Torna su WhatsApp, esporta di nuovo la chat e scegli Senza media.");
    return;
  }
  try {
    const text = await file.text();
    startFromText(text, groupInput.value);
  } catch {
    showError("Non riesco a leggere il file. Prova con un file .txt esportato da WhatsApp.");
  }
}

uploadBtn.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  handleFile(fileInput.files[0]);
  fileInput.value = "";
});

sampleBtn.addEventListener("click", async () => {
  errorEl.hidden = true;
  try {
    const res = await fetch(`sample-chat.txt`);
    if (!res.ok) throw new Error("fetch failed");
    const text = await res.text();
    if (!groupInput.value.trim()) groupInput.value = "I Disperati 🍕";
    startFromText(text, groupInput.value);
  } catch {
    showError("Non riesco a caricare la chat di esempio. Riprova.");
  }
});

["dragenter", "dragover"].forEach((ev) =>
  dropPanel.addEventListener(ev, (e) => {
    e.preventDefault();
    dropPanel.classList.add("dragging");
  }),
);
["dragleave", "drop"].forEach((ev) =>
  dropPanel.addEventListener(ev, (e) => {
    e.preventDefault();
    dropPanel.classList.remove("dragging");
  }),
);
dropPanel.addEventListener("drop", (e) => {
  const file = e.dataTransfer?.files?.[0];
  if (file) handleFile(file);
});

prevBtn.addEventListener("click", () => goTo(state.index - 1));
nextBtn.addEventListener("click", () => goTo(state.index + 1));
restartBtn.addEventListener("click", resetToLanding);

window.addEventListener("keydown", (e) => {
  if (storyWrap.hidden) return;
  if (e.key === "ArrowRight") goTo(state.index + 1);
  if (e.key === "ArrowLeft") goTo(state.index - 1);
});

// PWA: service worker for offline use and install prompt.
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
