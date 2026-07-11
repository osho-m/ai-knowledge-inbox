import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { Item, RetrievedChunk, SourceType } from "./types.js";

type StoredChunk = { itemId: number; content: string; embedding: number[] };
type Store = { items: Item[]; chunks: StoredChunk[]; nextItemId: number };
const storePath = resolve(process.cwd(), "data/knowledge-inbox.json");
mkdirSync(dirname(storePath), { recursive: true });

function readStore(): Store {
  if (!existsSync(storePath)) return { items: [], chunks: [], nextItemId: 1 };
  return JSON.parse(readFileSync(storePath, "utf8")) as Store;
}
function writeStore(store: Store): void { writeFileSync(storePath, JSON.stringify(store, null, 2)); }

/** A tiny file-backed vector store: deliberately simple and easy to inspect locally. */
export function addItem(input: { sourceType: SourceType; title?: string; rawContent: string; sourceUrl?: string }, chunks: { content: string; embedding: number[] }[]): Item {
  const store = readStore();
  const item: Item = { id: store.nextItemId++, sourceType: input.sourceType, title: input.title || null, rawContent: input.rawContent, sourceUrl: input.sourceUrl || null, createdAt: new Date().toISOString(), status: "ready" };
  store.items.push(item);
  store.chunks.push(...chunks.map((chunk) => ({ itemId: item.id, ...chunk })));
  writeStore(store);
  return item;
}

export function listItems(): Item[] { return readStore().items.sort((a, b) => b.id - a.id); }
const cosine = (a: number[], b: number[]) => a.reduce((total, value, i) => total + value * (b[i] || 0), 0);
export function nearest(query: number[], limit = 5): RetrievedChunk[] {
  const store = readStore();
  return store.chunks.map((chunk) => {
    const item = store.items.find((candidate) => candidate.id === chunk.itemId)!;
    return { itemId: item.id, itemTitle: item.title, sourceUrl: item.sourceUrl, content: chunk.content, score: cosine(query, chunk.embedding) };
  }).sort((a, b) => b.score - a.score).slice(0, limit);
}
