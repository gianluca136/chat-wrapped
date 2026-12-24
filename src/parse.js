// Parser for WhatsApp chat exports (.txt), Italian and English formats.
// Handles Android and iOS lines, 12h/24h clocks, 2 or 4 digit years, multiline messages.

const LINE_RE =
  /^\[?(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([ap])\.?m\.?)?\]?\s*(?:-\s*)?(.*)$/i;
const SENDER_RE = /^([^:]{1,48}): ([\s\S]*)$/;
const MEDIA_RE =
  /^\s*<?\s*(media|immagine|image|video|audio|figurina|sticker|gif|documento|document)\s+(omess[oa]|omitted)\s*>?\s*$/i;
const STICKER_RE = /(figurin[ae]\s+omess[ao]|sticker\s+omitted)/i;

export function parseChat(raw) {
  const text = String(raw)
    .replace(/[\u200e\u200f\u202a-\u202e]/g, "")
    .replace(/[\u202f\u00a0]/g, " ");

  const messages = [];
  let current = null;

  for (const line of text.split(/\r?\n/)) {
    const m = LINE_RE.exec(line);
    let parsedDate = null;

    if (m) {
      const [, d1, d2, y1, h1, min1, sec1, mer] = m;
      let day = +d1;
      let month = +d2;
      // Default is dd/mm (Italian export). Swap when the month cannot be > 12.
      if (day <= 12 && month > 12) {
        const tmp = day;
        day = month;
        month = tmp;
      }
      let year = +y1;
      if (y1.length <= 2) year += 2000;
      let hour = +h1;
      const minute = +min1;
      const second = sec1 ? +sec1 : 0;
      if (mer) {
        const p = mer.toLowerCase();
        if (p === "p" && hour < 12) hour += 12;
        if (p === "a" && hour === 12) hour = 0;
      }
      const date = new Date(year, month - 1, day, hour, minute, second);
      if (
        !Number.isNaN(date.getTime()) &&
        month >= 1 &&
        month <= 12 &&
        day >= 1 &&
        day <= 31 &&
        hour >= 0 &&
        hour <= 23 &&
        minute >= 0 &&
        minute <= 59
      ) {
        parsedDate = date;
      }
    }

    if (parsedDate) {
      const rest = m[8];
      const sm = SENDER_RE.exec(rest);
      if (sm) {
        current = {
          date: parsedDate,
          sender: sm[1].trim(),
          text: sm[2],
          system: false,
          kind: "text",
          stickers: false,
        };
      } else {
        current = { date: parsedDate, sender: null, text: rest, system: true, kind: "system", stickers: false };
      }
      messages.push(current);
    } else if (current && !current.system) {
      // Continuation line of a multiline message.
      current.text += "\n" + line;
    }
  }

  for (const msg of messages) {
    if (msg.system) continue;
    if (MEDIA_RE.test(msg.text)) {
      msg.kind = "media";
      msg.stickers = STICKER_RE.test(msg.text);
    }
  }

  return messages;
}
