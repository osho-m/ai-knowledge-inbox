/** Word chunks with 40-word overlap preserve a little context at boundaries. */
export function chunkText(text: string, size = 220, overlap = 40): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  if (!text.trim()) return [];
  const chunks: string[] = [];
  for (let start = 0; start < words.length; start += size - overlap) {
    chunks.push(words.slice(start, start + size).join(" "));
    if (start + size >= words.length) break;
  }
  return chunks;
}
