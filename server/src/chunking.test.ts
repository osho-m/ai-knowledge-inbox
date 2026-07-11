import test from "node:test";
import assert from "node:assert/strict";
import { chunkText } from "./chunking.js";

test("chunkText retains overlap and all source words", () => {
  const text = Array.from({ length: 12 }, (_, i) => `word${i}`).join(" ");
  const chunks = chunkText(text, 5, 2);
  assert.deepEqual(chunks, ["word0 word1 word2 word3 word4", "word3 word4 word5 word6 word7", "word6 word7 word8 word9 word10", "word9 word10 word11"]);
});
