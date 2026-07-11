import * as cheerio from "cheerio";
import { chunkText } from "./chunking.js";
import { embed } from "./ai.js";
import { addItem } from "./database.js";
import type { Item } from "./types.js";

export async function ingest(input: { type: "note" | "url"; content?: string; url?: string; title?: string }): Promise<Item> {
  let rawContent = input.content?.trim() || "";
  let title = input.title?.trim();
  let sourceUrl: string | undefined;
  if (input.type === "url") {
    sourceUrl = input.url!;
    const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(10_000), headers: { "User-Agent": "KnowledgeInboxBot/1.0" } });
    if (!response.ok) throw new Error(`Could not fetch URL (HTTP ${response.status})`);
    const $ = cheerio.load(await response.text());
    $("script, style, noscript, nav, footer, header").remove();
    title ||= $("title").first().text().trim();
    rawContent = $("main, article, body").first().text().replace(/\s+/g, " ").trim();
  }
  if (rawContent.length < 10) throw new Error("Content needs at least 10 characters after extraction.");
  const chunks = chunkText(rawContent);
  const embeddings = await embed(chunks);
  return addItem({ sourceType: input.type, title, rawContent, sourceUrl }, chunks.map((content, i) => ({ content, embedding: embeddings[i] })));
}
