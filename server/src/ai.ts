import OpenAI from "openai";
import type { RetrievedChunk } from "./types.js";

const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const embeddingModel = process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";
const chatModel = process.env.OPENAI_CHAT_MODEL || "gpt-4.1-mini";

// Offline fallback makes the exercise runnable without credentials; it is lexical, not semantic.
function localVector(text: string): number[] {
  const vector = new Array(256).fill(0);
  for (const token of text.toLowerCase().match(/[a-z0-9]+/g) || []) {
    let hash = 0; for (const char of token) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    vector[hash % vector.length] += 1;
  }
  const magnitude = Math.hypot(...vector) || 1;
  return vector.map((value) => value / magnitude);
}

export async function embed(texts: string[]): Promise<number[][]> {
  if (!client) return texts.map(localVector);
  const response = await client.embeddings.create({ model: embeddingModel, input: texts });
  return response.data.map((row) => row.embedding);
}

export async function answer(question: string, chunks: RetrievedChunk[]): Promise<string> {
  const context = chunks.map((chunk, index) => `[${index + 1}] ${chunk.content}`).join("\n\n");
  if (!client) return `Demo mode (no OPENAI_API_KEY): the most relevant saved passages are shown below. Configure a key to synthesize an answer.\n\n${chunks.map((c, i) => `[${i + 1}] ${c.content.slice(0, 350)}`).join("\n\n")}`;
  const response = await client.chat.completions.create({
    model: chatModel,
    messages: [
      { role: "system", content: "Answer only from the supplied context. If it does not answer the question, say so. Cite supporting passages with [1], [2], etc. Be concise." },
      { role: "user", content: `Context:\n${context}\n\nQuestion: ${question}` }
    ],
    temperature: 0.2
  });
  return response.choices[0]?.message.content || "I could not generate an answer.";
}
