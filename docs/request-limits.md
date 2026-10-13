# Diagnosing a rejected request

Check the HTTP status and the JSON `error` field before retrying. The [request schemas](../server/src/index.ts) run before [text extraction](../server/src/ingest.ts).

| Field | Accepted input |
| --- | --- |
| Note `content` | 10 to 100,000 characters, with at least 10 left after trimming |
| Note or URL `title` | Optional, at most 200 characters |
| URL `url` | Valid URL up to 2,048 characters |
| Query `question` | 3 to 2,000 characters |

## A quick check without saving a note

```bash
curl -i http://localhost:3001/ingest \
  -H 'Content-Type: application/json' \
  -d '{"type":"note","content":"too short"}'
```

The nine-character value fails validation with `400`. Change it to `"  too short  "` and the request passes the length check, then fails with `422` when trimming leaves nine characters. Neither request reaches the embedding provider.

For a URL, `422` can also mean the site returned an unsuccessful HTTP response or there was too little text after extraction. A network error or timeout can reach the generic `500` handler. Check the API terminal for details before retrying.
