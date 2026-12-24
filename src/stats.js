// Chat statistics: pure functions, no browser APIs.

const STOPWORDS = new Set(
  `il lo la i gli le un uno una di a da in con su per tra fra e o ma che chi cui non ne del dello della dei degli delle al allo alla ai agli alle dal dallo dalla dai dagli dalle nel nello nella nei negli nelle sul sullo sulla sui sugli sulle come più anche sono sei siamo siete era erano essere stato stata questo questa questi queste quello quella quelli quelle cosa cose mi ti ci vi si me te lui lei noi voi loro mio mia miei mie tuo tua suoi sue c'è ecc poi quindi dove quando perché però già ancora sempre mai molto poco tanto tutto tutti tutta tutte fare fatto fa ho hai ha abbiamo avete hanno avere posso puoi può voglio vuoi vuole oggi domani ieri adesso ora bene male sì no boh ok okay va the a an and or but to of in on for with is are was were be been i you he she it we they this that not yes at by from as so if my your his her our their me him them do does did have has had will would can could just about`.split(
    /\s+/,
  ),
);

// Laughter / filler words. Words are tokenized to letters only, so no punctuation here.
const FILLER_RE = /^(?:a?h(?:a|e|i|o){2,}|eh{2,}|ih{2,}|oh{2,}|lol+|xd+|ahah+|eheh+)$/i;

const EMOJI_RE = /\p{Extended_Pictographic}(\uFE0F)?/gu;

function topEntries(map, n) {
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([key, count]) => ({ [map === emojiMap ? "emoji" : "word"]: key, count }));
}

// Small trick: tag emoji maps so topEntries can name the field correctly.
const emojiMap = { __emoji: true };
function makeEmojiMap() {
  return new Map();
}
function topEmoji(map, n) {
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([emoji, count]) => ({ emoji, count }));
}
function topWords(map, n) {
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([word, count]) => ({ word, count }));
}

function median(values) {
  if (!values.length) return null;
  const a = [...values].sort((x, y) => x - y);
  const mid = Math.floor(a.length / 2);
  return a.length % 2 ? a[mid] : Math.round((a[mid - 1] + a[mid]) / 2);
}

export function buildStats(messagesAll, groupName = "Il tuo gruppo") {
  const messages = messagesAll
    .filter((m) => !m.system && m.sender)
    .sort((a, b) => a.date - b.date);

  const total = messages.length;
  const byName = new Map();
  for (const m of messages) {
    if (!byName.has(m.sender)) {
      byName.set(m.sender, {
        name: m.sender,
        messages: 0,
        textMessages: 0,
        media: 0,
        stickers: 0,
        links: 0,
        allWords: 0,
        night: 0,
        wordsMap: new Map(),
        emojisMap: makeEmojiMap(),
        longestMessage: { text: "", words: 0 },
        gaps: [],
        streakMax: 0,
        starters: 0,
      });
    }
  }

  const globalWords = new Map();
  const globalEmojis = new Map();
  const dayCounts = new Map();
  const hourCounts = new Array(24).fill(0);

  let prev = null;
  let run = null;
  let streak = { name: null, count: 0 };
  let longestSilence = { ms: 0, from: null, to: null };

  for (const m of messages) {
    const s = byName.get(m.sender);
    s.messages++;

    const hour = m.date.getHours();
    hourCounts[hour]++;
    if (hour >= 23 || hour < 6) s.night++;

    const dayKey = `${m.date.getFullYear()}-${m.date.getMonth() + 1}-${m.date.getDate()}`;
    const dc = dayCounts.get(dayKey) || { date: m.date, count: 0 };
    dc.count++;
    dayCounts.set(dayKey, dc);

    if (prev) {
      const gap = m.date - prev.date;
      if (gap > longestSilence.ms) {
        longestSilence = { ms: gap, from: prev.sender, to: m.sender };
      }
      if (gap > 3 * 3600 * 1000) s.starters++;
      if (prev.sender !== m.sender && gap >= 0 && gap <= 6 * 3600 * 1000) {
        // Exports have minute precision only: messages in the same minute show gap 0.
        // Count them as a fast reply (about 30 seconds) instead of zero.
        s.gaps.push(gap === 0 ? 30000 : gap);
      }
    } else {
      s.starters++;
    }

    // Raffica: consecutive messages from the same person within 15 minutes.
    if (run && run.name === m.sender && m.date - run.last <= 15 * 60 * 1000) {
      run.count++;
      run.last = m.date;
    } else {
      run = { name: m.sender, count: 1, last: m.date };
    }
    if (run.count > s.streakMax) s.streakMax = run.count;
    if (run.count > streak.count) streak = { name: m.sender, count: run.count };

    if (m.kind === "media") {
      s.media++;
      if (m.stickers) s.stickers++;
    } else {
      s.textMessages++;
      const words = m.text.toLowerCase().match(/\p{L}+/gu) || [];
      s.allWords += words.length;
      for (const w of words) {
        if (w.length < 3) continue;
        if (STOPWORDS.has(w)) continue;
        if (FILLER_RE.test(w)) continue;
        s.wordsMap.set(w, (s.wordsMap.get(w) || 0) + 1);
        globalWords.set(w, (globalWords.get(w) || 0) + 1);
      }
      const links = m.text.match(/https?:\/\/\S+/gi);
      if (links) s.links += links.length;
      if (words.length > s.longestMessage.words) {
        s.longestMessage = { text: m.text, words: words.length };
      }
    }

    const emojis = m.text.match(EMOJI_RE) || [];
    for (const e of emojis) {
      const key = e;
      s.emojisMap.set(key, (s.emojisMap.get(key) || 0) + 1);
      globalEmojis.set(key, (globalEmojis.get(key) || 0) + 1);
    }

    prev = m;
  }

  const participants = [...byName.values()]
    .map((s) => ({
      name: s.name,
      messages: s.messages,
      textMessages: s.textMessages,
      media: s.media,
      stickers: s.stickers,
      links: s.links,
      share: total ? Math.round((s.messages / total) * 1000) / 10 : 0,
      avgWords: s.textMessages ? Math.round((s.allWords / s.textMessages) * 10) / 10 : 0,
      night: s.night,
      longestMessage: s.longestMessage,
      medianReplyMs: median(s.gaps),
      topWord: topWords(s.wordsMap, 1)[0] || null,
      topEmojis: topEmoji(s.emojisMap, 3),
      streakMax: s.streakMax,
      starters: s.starters,
    }))
    .sort((a, b) => b.messages - a.messages || a.name.localeCompare(b.name));

  const busiestDay = [...dayCounts.values()].sort((a, b) => b.count - a.count)[0] || null;

  let busiestHour = { hour: 0, count: 0 };
  hourCounts.forEach((count, hour) => {
    if (count > busiestHour.count) busiestHour = { hour, count };
  });

  return {
    groupName,
    totalMessages: total,
    participantsCount: participants.length,
    firstDate: messages[0]?.date || null,
    lastDate: messages[messages.length - 1]?.date || null,
    participants,
    topWords: topWords(globalWords, 8),
    topEmojis: topEmoji(globalEmojis, 5),
    busiestDay,
    busiestHour,
    longestSilence,
    streak,
  };
}

/* ---------- Formatting helpers ---------- */

const pad2 = (n) => String(n).padStart(2, "0");

export function formatNumber(n) {
  return Number(n).toLocaleString("it-IT");
}

export function formatReply(ms) {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} second${s === 1 ? "o" : "i"}`;
  const min = Math.floor(s / 60);
  const sec = s % 60;
  if (min < 60) return min < 10 && sec >= 5 ? `${min} min ${sec} s` : `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} ${h === 1 ? "ora" : "ore"}`;
}

export function formatGap(ms) {
  const mins = Math.round(ms / 60000);
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  const parts = [];
  if (days) parts.push(`${days} ${days === 1 ? "giorno" : "giorni"}`);
  if (hours) parts.push(`${hours} ${hours === 1 ? "ora" : "ore"}`);
  if (!days && m) parts.push(`${m} min`);
  if (!parts.length) parts.push(`${Math.max(1, Math.round(ms / 60000))} min`);
  return parts.join(" e ");
}

const dfDay = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long" });
const dfDayYear = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric" });
const dfWeekday = new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long" });

export function formatPeriod(first, last) {
  if (!first || !last) return "";
  if (first.toDateString() === last.toDateString()) return dfDayYear.format(first);
  if (first.getFullYear() === last.getFullYear()) {
    if (first.getMonth() === last.getMonth()) return `${first.getDate()}–${dfDayYear.format(last)}`;
    return `${dfDay.format(first)} – ${dfDayYear.format(last)}`;
  }
  return `${dfDayYear.format(first)} – ${dfDayYear.format(last)}`;
}

export function formatDayLong(date) {
  if (!date) return "—";
  const s = dfWeekday.format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatHourRange(hour) {
  return `${pad2(hour)}:00–${pad2((hour + 1) % 24)}:00`;
}
