# Reading a search result

After the [release-plan example](../README.md#quickstart), inspect the first entry in `sources`. Match its `itemId` with an `id` from `GET /items`. The number in square brackets in an answer is the position of a passage in that response. It can change on the next query.

## Why passages overlap

The [chunker](../server/src/chunking.ts) takes 220 words at a time and advances by 180. A 221-word note yields two passages covering words 1–220 and 181–221. A sentence near word 200 can appear twice.

The API returns up to five passages across the entire inbox. Several can share an item ID. To count distinct documents, count unique IDs.

## Why an unrelated note can appear

The [ranking code](../server/src/database.ts) sorts by vector dot product and keeps the leading results without a minimum score. With only one note saved, even an unrelated question can return it. Check the actual text for support. In demo mode the answer quotes up to 350 characters per passage, while `sources[].content` contains the full chunk.
