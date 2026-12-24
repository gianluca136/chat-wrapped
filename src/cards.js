// Builds the sequence of story cards from the computed stats.

export function buildCards(stats) {
  const p = stats.participants;
  const top = p[0];

  const night = [...p].sort((a, b) => b.night - a.night || b.messages - a.messages)[0] || null;

  const fastest =
    p.filter((x) => x.medianReplyMs != null).sort((a, b) => a.medianReplyMs - b.medianReplyMs)[0] ||
    null;

  const writer =
    [...p].sort((a, b) => b.longestMessage.words - a.longestMessage.words || b.messages - a.messages)[0] ||
    null;

  const media = [...p].sort((a, b) => b.media - a.media || b.messages - a.messages)[0] || null;

  return [
    { kind: "cover", accent: "violet" },
    { kind: "ranking", accent: "pink", winner: top, bars: p.slice(0, 5) },
    { kind: "night", accent: "indigo", winner: night },
    { kind: "fast", accent: "cyan", winner: fastest },
    { kind: "writer", accent: "amber", winner: writer },
    { kind: "words", accent: "rose", stats },
    { kind: "media", accent: "green", winner: media },
    { kind: "moments", accent: "orange", stats },
    { kind: "final", accent: "violet" },
  ];
}
