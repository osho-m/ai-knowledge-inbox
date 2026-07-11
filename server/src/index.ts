import "dotenv/config";
import cors from "cors";
import express from "express";
import pino from "pino";
import { pinoHttp } from "pino-http";
import { z } from "zod";
import { answer, embed } from "./ai.js";
import { listItems, nearest } from "./database.js";
import { ingest } from "./ingest.js";

const logger = pino({ level: process.env.LOG_LEVEL || "info" });
const app = express();
app.use(cors()); app.use(express.json({ limit: "1mb" })); app.use(pinoHttp({ logger }));
const ingestSchema = z.discriminatedUnion("type", [z.object({ type: z.literal("note"), content: z.string().min(10).max(100_000), title: z.string().max(200).optional() }), z.object({ type: z.literal("url"), url: z.string().url().max(2048), title: z.string().max(200).optional() })]);
const querySchema = z.object({ question: z.string().min(3).max(2_000) });

app.post("/ingest", async (req, res, next) => { try { const item = await ingest(ingestSchema.parse(req.body)); res.status(201).json({ item }); } catch (error) { next(error); } });
app.get("/items", (_req, res) => res.json({ items: listItems() }));
app.post("/query", async (req, res, next) => { try { const { question } = querySchema.parse(req.body); const chunks = nearest((await embed([question]))[0]); if (!chunks.length) return res.status(409).json({ error: "No content has been saved yet." }); res.json({ answer: await answer(question, chunks), sources: chunks }); } catch (error) { next(error); } });
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => { const message = error instanceof Error ? error.message : "Unexpected server error"; const status = error instanceof z.ZodError ? 400 : /fetch URL|Content needs/.test(message) ? 422 : 500; logger.error({ err: error }, "request failed"); res.status(status).json({ error: status === 500 ? "Something went wrong while processing your request." : message }); });
app.listen(Number(process.env.PORT) || 3001, () => logger.info({ port: process.env.PORT || 3001 }, "API listening"));
