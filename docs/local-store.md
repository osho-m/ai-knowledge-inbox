# Keeping local indexes separate

The [store](../server/src/database.ts) resolves `data/knowledge-inbox.json` from the API process's working directory. Starting the server from a different directory can make an existing inbox look empty.

1. Check `GET /items` on the API you are using. The response includes the original text, so keep it private.
2. Stop the server before copying the JSON file. Keep backups outside the repository. The ignore rule covers the original path, and a renamed copy may appear in Git.
3. To start a separate index, use a fresh checkout with its own `.env` and start it from that checkout's root. Run one server at a time on the default port.

## Changing the embedding model

Demo mode hashes tokens into 256 positions. A hosted embedding model assigns different meanings to its coordinates. The store records vectors without a model identifier and compares them directly.

When switching providers or embedding models, save the original notes and URLs and ingest them again in the separate index. A URL can change between visits. Use the saved `rawContent` as a note if you need to preserve a passage exactly and it fits the note limit.
