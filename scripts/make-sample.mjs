// Generates a deterministic, realistic Italian WhatsApp group chat export.
// Output: public/sample-chat.txt

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(14092025);
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
const rand = (min, max) => min + Math.floor(rng() * (max - min + 1));

const MSGS = [];
const add = (date, sender, text) => MSGS.push({ date, sender, text });

const OPENERS = {
  Giulia: [
    "ragaaa che si fa stasera?",
    "buongiorno banda ☀️",
    "chi c'è stasera?",
    "dai organizziamo qualcosa!",
    "io propongo pizza 🍕",
    "raga ma stasera pizza? 🍕",
    "buongiornoooo 🌞",
    "chi viene a fare una passeggiata?",
  ],
  Marco: [
    "buongiorno popolo",
    "raga ma che giornata di merda 😂",
    "chi ha voglia di uscire?",
    "stasera si gioca?",
    "svegliaaaaa",
    "raga novità: ho fame",
  ],
  Sara: [
    "ciaoo a tutti",
    "che si fa oggi?",
    "io ci sono solo dopo le 19",
    "buongiornoooo",
    "qualcuno viene a correre?",
  ],
  Luca: ["raga buongiorno", "stasera ci sono anche io", "chi viene a prendermi?", "io ci sto, ore?"],
  Martina: [
    "non riesco a dormire 😭",
    "nessuno è sveglio?",
    "domani ho l'esame aiutatemi",
    "sto studiando da 4 ore, aiuto 📚",
    "raga ho bisogno di una pausa",
  ],
};

const REPLIES = {
  Giulia: [
    "perfetto, prenoto per le 20:30 🍕",
    "allora ci vediamo in piazza",
    "io passo a prendere Martina",
    "chi si aggiunge entro stasera?",
    "dai raga che ci divertiamo",
    "ricordate che c'è anche il dolce",
    "vabbè poi decidiamo",
    "ahah sì sì",
    "dai che è venerdì 🎉",
    "raga dai che stasera si fa",
    "raga chi c'è?",
  ],
  Marco: [
    "ahahahahahah",
    "io ci sto, ovvio",
    "raga ma non ho soldi 💀",
    "chi porta il monopattino?",
    "ma quale pizzeria che è chiusa di lunedì",
    "vabbè dai vengo",
    "ho sentito dire che c'è una festa in centro 👀",
    "ahahah ma sei serio?",
    "raga io sono già pronto",
    "dai che stasera si fa tardi",
    "raga chi gioca a calcetto domani?",
    "raga ma davvero?",
  ],
  Sara: [
    "io porto il cane 🐶",
    "vabbè io non vengo allora 😂",
    "aspetta che controllo",
    "sììì ci sono",
    "dai che bello 💅",
    "ci vediamo davanti a scuola?",
    "non ho capito niente ahah",
    "presente ✅",
    "ahahahaha mi fai morire 💀",
    "io ci sto ma poco tempo",
  ],
  Luca: [
    "arrivo tra 10 min",
    "passa qualcuno a prendermi? 🚗",
    "ho visto quel video raga, assurdo",
    "vabbè ci sono anche io",
    "aspetta che guardo gli orari",
    "io stasera non ce la faccio, domani?",
    "ok ma non troppo tardi che ho sveglia presto",
    "a che ora?",
    "dai ci sto",
  ],
  Martina: [
    "non ce la faccio più 😭",
    "io ci sono se si finisce presto",
    "domani ho l'esame aiutatemi",
    "sto morendo sui libri 📚",
    "raga ma dorme qualcuno?",
    "sì dai vengo, mi serve una pausa",
    "😂😂😂",
    "vabbè dai ci sto",
    "io arrivo dopo ma ci sono",
  ],
};

const LINKS = [
  "https://open.spotify.com/track/0abcXYZ123",
  "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "https://www.instagram.com/p/Cxyz123/",
];

const NIGHT_TEXTS = [
  "non riesco a dormire 😭",
  "nessuno è sveglio?",
  "domani ho la sveglia alle 6 e io sono qui",
  "sto studiando da 4 ore, aiutatemi 📚",
  "raga ma dorme qualcuno?",
  "💀",
  "Figurina omessa",
  "non ce la faccio più 😭",
  "domani ho l'esame, pregate per me",
];

function pickStarter() {
  const r = rng();
  if (r < 0.44) return "Giulia";
  if (r < 0.66) return "Marco";
  if (r < 0.82) return "Sara";
  if (r < 0.92) return "Luca";
  return "Martina";
}

function pickReplier(prev) {
  const weights = { Giulia: 0.27, Marco: 0.27, Sara: 0.21, Luca: 0.12, Martina: 0.13 };
  if (prev) weights[prev] = 0.02;
  let r = rng();
  for (const [name, w] of Object.entries(weights)) {
    if (r < w) return name;
    r -= w;
  }
  return "Giulia";
}

function replyGap(next) {
  if (next === "Giulia") return rand(12, 48) * 1000;
  if (next === "Marco") return rand(18, 80) * 1000;
  if (next === "Sara") return rand(22, 100) * 1000;
  if (next === "Martina") return rand(25, 120) * 1000;
  // Luca è quello che risponde con calma.
  return rng() < 0.72 ? rand(9, 23) * 60000 : rand(30, 90) * 1000;
}

function replyText(next, prev) {
  const roll = rng();
  if (next === "Luca" && roll < 0.16) return pick(LINKS);
  if ((next === "Sara" || next === "Martina") && roll < 0.14) return "Figurina omessa";
  if (roll < 0.2) return "Media omesso";
  return pick(REPLIES[next]);
}

function addBlock(day, hMin, hMax, minCount, maxCount) {
  const start = new Date(2025, 8, day, rand(hMin, hMax), rand(0, 59), 0);
  const starter = pickStarter();
  add(start, starter, pick(OPENERS[starter]));
  let t = start;
  let prev = starter;
  const count = rand(minCount, maxCount);
  for (let i = 1; i < count; i++) {
    let sender = pickReplier(prev);
    // Messaggi multipli di fila (soprattutto Marco).
    if (prev !== "Luca" && rng() < 0.11) sender = prev;
    const gap = sender === prev ? rand(8, 40) * 1000 : replyGap(sender);
    t = new Date(t.getTime() + gap);
    add(t, sender, replyText(sender, prev));
    prev = sender;
  }
  return t;
}

const NIGHT_DAYS = [1, 2, 4, 7, 8, 10, 11, 13];

for (let day = 1; day <= 14; day++) {
  if (day === 6) continue; // giornata di silenzio

  if (NIGHT_DAYS.includes(day)) {
    let t = new Date(2025, 8, day, rand(0, 1), rand(5, 50), 0);
    const n = rand(1, 3);
    for (let i = 0; i < n; i++) {
      add(t, "Martina", pick(NIGHT_TEXTS));
      t = new Date(t.getTime() + rand(25, 95) * 1000);
    }
    if (day === 4) add(new Date(2025, 8, day, 1, rand(25, 45), 5), "Marco", "ma vai a dormire 😂");
  }

  if (day !== 1 && rng() < 0.7) addBlock(day, 8, 10, 3, 6);
  if (rng() < 0.55) addBlock(day, 14, 15, 3, 6);

  const end = addBlock(day, 20, 22, 4, 8);
  if (day === 3) {
    // Il romanzo di Giulia.
    add(
      new Date(end.getTime() + 45 * 1000),
      "Giulia",
      "Ragazzi io volevo solo dire che è bello ritrovarci tutti insieme dopo quest'estate assurda ❤️ tra chi è partito, chi ha lavorato e chi ha studiato come una pazza... organizziamo più serate così, promesso?",
    );
  }
  if (day === 9) {
    add(new Date(end.getTime() + 30 * 1000), "Marco", "raga");
    add(new Date(end.getTime() + 44 * 1000), "Marco", "ma ci siete?");
    add(new Date(end.getTime() + 58 * 1000), "Marco", "helloooo 👀");
  }
}

MSGS.sort((a, b) => a.date - b.date);

const pad = (n) => String(n).padStart(2, "0");
const lines = MSGS.map((m) => {
  const d = m.date;
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}, ${pad(d.getHours())}:${pad(d.getMinutes())} - ${m.sender}: ${m.text}`;
});

const out = [
  "01/09/25, 08:00 - I messaggi e le chiamate sono crittografati end-to-end. Solo i partecipanti a questa chat possono leggerli o ascoltarli.",
  ...lines,
].join("\n");

const target = new URL("../public/sample-chat.txt", import.meta.url);
mkdirSync(dirname(target.pathname), { recursive: true });
writeFileSync(target, out + "\n");
console.log(`Sample chat written: ${MSGS.length} messages`);
