# AI Knowledge Inbox

A deliberately small, production-shaped RAG application. Save notes or web pages, then ask questions against that saved content. Answers include the retrieved source passages so users can inspect the grounding.

## Run locally

**Prerequisite:** Node.js 20+ (the URL fetcher uses the built-in `fetch` API).

```bash
git clone <your-repository-url>
cd ai-knowledge-inbox
cp .env.example .env
npm install
npm run dev
```

Open http://127.0.0.1:5173. The API runs on http://localhost:3001. Local items and vectors are saved at `data/knowledge-inbox.json`.

To use real semantic retrieval and generated answers, put an OpenAI key in `.env`:

```bash
OPENAI_API_KEY=your_key_here
```

Without a key, the app remains usable in an explicit **demo mode**: it uses deterministic hashed token vectors and returns the matching passages rather than pretending to generate an answer. This keeps setup friction low while making the production integration path clear.

## API

`POST /ingest`

```json
{ "type": "note", "title": "Optional", "content": "At least ten characters of text." }
```

```json
{ "type": "url", "url": "https://example.com/article" }
```

Creates and indexes an item. URL fetching, extraction, chunking, and embeddings are asynchronous. Returns `201 { "item": ... }` on success, `400` for malformed input, `422` for an unfetchable/extract-empty URL, and `500` for a service failure.

`GET /items` returns `{ "items": [...] }` ordered newest first.

`POST /query`

```json
{ "question": "What did I save about the rollout?" }
```

Returns `{ "answer": "...", "sources": [...] }`; returns `409` when there is no indexed content.

## Design decisions and tradeoffs

### Retrieval pipeline

- **Extraction:** URLs are fetched from the server, with a 10-second timeout and a conservative DOM cleanup. That avoids browser CORS limitations. It will not handle JavaScript-rendered pages or paywalls; a production system would use a rendering/extraction service and SSRF protections.
- **Chunking:** content is split into 220-word chunks with a 40-word overlap. The overlap preserves meaning across a boundary without multiplying storage too aggressively. A production version would tokenize for the selected embedding model and preserve heading-aware sections.
- **Vector storage:** embeddings are JSON arrays in a tiny file-backed store. It is inspectable, zero-ops, and ideal for a single-user local demo. Cosine scoring is done in process, so it becomes slow as chunk count grows. At scale, move vectors to pgvector/Qdrant/Pinecone, use ANN search, and retain Postgres for item metadata.
- **Generation:** the server retrieves the top five chunks and explicitly instructs the model to answer only from them and cite numbered context passages. The UI independently renders the exact retrieved snippets, rather than relying on model-generated citations alone.

### Async and reliability

Ingestion is an asynchronous request pipeline: URL fetch, extraction, OpenAI calls, and database transaction are all awaited and failures become useful HTTP errors. For a small app, waiting for indexing before returning `201` guarantees that a listed item is queryable immediately. For long pages or high traffic, return `202` plus an item/job status, put extraction/embedding work on a durable queue, retry transient failures, and expose polling or SSE progress.

Structured JSON request logs use Pino. Request validation is centralized with Zod. Error responses deliberately do not disclose upstream/OpenAI internals on `500`; the full error is present in server logs.

## Project layout

```
client/              React + Vite UI
server/src/ai.ts     Embedding/generation provider boundary and demo fallback
server/src/chunking.ts
server/src/ingest.ts URL extraction and indexing orchestration
server/src/database.ts File-backed persistence and nearest-neighbor scoring
server/src/index.ts  HTTP boundary, validation, logging, error mapping
```

## Production next steps

Add authentication and tenant isolation; SSRF-safe URL fetching (DNS/IP allow/deny rules, redirect limits, response size/type checks); background jobs; model/embedding versioning and re-indexing; rate limits; tracing and metrics; database migrations and backups; evaluation cases for retrieval quality; and a real vector index. Content and logs should also be reviewed for retention and privacy policies before handling sensitive data.
