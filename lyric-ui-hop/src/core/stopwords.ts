export const STOPWORDS = new Set([
  // Indonesian
  "yang", "dan", "di", "ke", "dari", "untuk", "aku", "kau", "ku", "mu",
  "kamu", "dia", "ia", "ini", "itu", "saat", "pada", "dengan", "tak",
  "tidak", "ada", "akan", "juga", "sudah", "belum",
  // English
  "the", "and", "but", "for", "with", "that", "this", "from", "have",
  "been", "will", "would", "could", "should", "they", "them", "then",
  "than", "when", "what", "where", "your", "youre", "dont", "cant",
  "wont", "just", "like", "know", "ever", "gonna", "into", "over",
]);

export function pickKeyWord(
  text: string,
  explicitKey?: string,
  emphasisWord?: string
): string {
  if (explicitKey && explicitKey.trim()) return explicitKey.trim().toUpperCase();
  if (emphasisWord && emphasisWord.trim()) return emphasisWord.trim().toUpperCase();

  const cleanWords = text
    .replace(/[^a-zA-Z0-9\s']/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^'+|'+$/g, ""))
    .filter(Boolean);

  const candidates = cleanWords.filter(
    (w) => w.length >= 4 && !STOPWORDS.has(w.toLowerCase().replace(/'/g, ""))
  );

  if (candidates.length > 0) {
    let best = candidates[0];
    for (const c of candidates) {
      if (c.length > best.length) best = c;
    }
    return best.toUpperCase();
  }

  return (cleanWords[cleanWords.length - 1] ?? text.slice(0, 8)).toUpperCase();
}
