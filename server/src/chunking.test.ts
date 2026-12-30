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

test("rejects invalid chunk sizes and overlaps, including for empty text", () => {
  for (const [size, overlap] of [
    [0, 0], [-1, 0], [1.5, 0], [Number.NaN, 0], [Number.POSITIVE_INFINITY, 0],
    [5, -1], [5, 1.5], [5, 5], [5, 6], [5, Number.NaN],
  ]) {
    assert.throws(() => chunkText("", size, overlap), RangeError);
    assert.throws(() => chunkText("one two three four five six", size, overlap), RangeError);
  }
});

test("allows zero overlap and an overlap one word smaller than the chunk", () => {
  assert.deepEqual(chunkText("one two three", 2, 0), ["one two", "three"]);
  assert.deepEqual(chunkText("one two three", 2, 1), ["one two", "two three"]);
  assert.deepEqual(chunkText("  ", 2, 1), []);
});
