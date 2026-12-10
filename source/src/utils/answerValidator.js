/**
 * Validates student's arranged words against the original sentence.
 * - Case-insensitive
 * - Exact punctuation check
 * - Rejects missing, extra, or misordered words
 */
export function validateAnswer(arrangedWords, originalSentence) {
  if (!originalSentence) return false;
  const expectedTokens = originalSentence
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean);

  if (!Array.isArray(arrangedWords) || arrangedWords.length !== expectedTokens.length) {
    return false;
  }

  for (let i = 0; i < expectedTokens.length; i++) {
    const actual = (arrangedWords[i]?.text || '').trim().toLowerCase();
    const expected = expectedTokens[i].trim().toLowerCase();
    if (actual !== expected) {
      return false;
    }
  }
  return true;
}
