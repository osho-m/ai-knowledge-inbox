export type SourceType = "note" | "url";

export interface Item {
  id: number;
  sourceType: SourceType;
  title: string | null;
  rawContent: string;
  sourceUrl: string | null;
  createdAt: string;
  status: "ready" | "failed";
}

export interface RetrievedChunk {
  itemId: number;
  itemTitle: string | null;
  sourceUrl: string | null;
  content: string;
  score: number;
}
