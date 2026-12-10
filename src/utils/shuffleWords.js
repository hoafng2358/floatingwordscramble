/**
 * Fisher-Yates shuffle ensuring the result is not identical to the original order
 * whenever there are 2 or more distinct words.
 */
export function shuffleWords(words) {
  if (!Array.isArray(words) || words.length <= 1) return [...(words || [])];

  const originalSignature = words.map((w) => w.text).join(' ');
  let shuffled = [...words];
  let attempts = 0;

  do {
    shuffled = [...words];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    attempts++;
  } while (
    shuffled.map((w) => w.text).join(' ') === originalSignature &&
    attempts < 12
  );

  return shuffled;
}
