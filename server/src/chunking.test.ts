import test from "node:test";
import assert from "node:assert/strict";
import { chunkText } from "./chunking.js";

test("the default chunk ends at 220 words and carries 40 into the next passage", () => {
  const words = Array.from({ length: 221 }, (_, i) => `word${i + 1}`);
  const first = words.slice(0, 220).join(" ");

  assert.deepEqual(chunkText(first), [first]);
  assert.deepEqual(chunkText(words.join(" ")), [first, words.slice(180).join(" ")]);
});

test("chunkText retains overlap and all source words", () => {
  const text = Array.from({ length: 12 }, (_, i) => `word${i}`).join(" ");
  const chunks = chunkText(text, 5, 2);
  assert.deepEqual(chunks, ["word0 word1 word2 word3 word4", "word3 word4 word5 word6 word7", "word6 word7 word8 word9 word10", "word9 word10 word11"]);
});
