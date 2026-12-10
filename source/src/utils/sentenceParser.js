const CARD_PALETTE = [
  { bg: '#FF7B7B', border: '#E05252', text: '#FFFFFF' }, // Coral Red
  { bg: '#FFD166', border: '#E5B23C', text: '#3B2F1E' }, // Sunny Yellow
  { bg: '#4ADE80', border: '#22C55E', text: '#143D22' }, // Meadow Green
  { bg: '#38BDF8', border: '#0284C7', text: '#FFFFFF' }, // Sky Blue
  { bg: '#C084FC', border: '#9333EA', text: '#FFFFFF' }, // Playful Purple
  { bg: '#FB923C', border: '#EA580C', text: '#FFFFFF' }, // Tangerine
  { bg: '#F472B6', border: '#DB2777', text: '#FFFFFF' }, // Bubblegum Pink
  { bg: '#2DD4BF', border: '#0D9488', text: '#113834' }, // Mint Teal
];

/**
 * Splits a sentence into clean word card tokens preserving punctuation attached to words,
 * capitalization, proper nouns, and special characters.
 */
export function parseSentenceToWords(sentence) {
  if (!sentence || typeof sentence !== 'string') return [];
  const normalized = sentence.trim().replace(/\s+/g, ' ');
  if (!normalized) return [];

  const tokens = normalized.split(' ');
  return tokens.map((token, idx) => {
    const palette = CARD_PALETTE[idx % CARD_PALETTE.length];
    return {
      id: `word-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      originalIndex: idx,
      text: token,
      color: palette,
    };
  });
}

export function cloneWordListWithFreshIds(wordObjects, prefix = 'p1') {
  return wordObjects.map((w, idx) => ({
    ...w,
    id: `${prefix}-w-${idx}-${Math.random().toString(36).slice(2, 6)}`,
  }));
}

// Game cards get random colors (repeats allowed) so color never hints at word order
export function randomizeColors(words) {
  return words.map((w) => ({
    ...w,
    color: CARD_PALETTE[Math.floor(Math.random() * CARD_PALETTE.length)],
  }));
}
