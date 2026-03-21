# Zero-PDF — API Documentation

## Base URL

- **Local**: `http://localhost:3001`
- **Production**: Your Railway deployment URL (e.g., `https://zero-pdf-api.up.railway.app`)

---

## Endpoints

### `GET /api/health`

Health check endpoint for monitoring and container orchestration.

**Response** `200 OK`
```json
{
  "status": "healthy",
  "service": "zero-pdf-api",
  "timestamp": "2026-03-21T18:42:39.000Z"
}
```

---

### `POST /api/process-download`

Stateless PDF processing endpoint. Receives raw PDF bytes, applies processing, and returns processed PDF bytes. **No data is stored — pure request/response.**

**Headers**
| Header | Value |
|---|---|
| `Content-Type` | `application/octet-stream` |
| `Origin` | Must match `ALLOWED_ORIGIN` env var |

**Request Body**: Raw PDF file bytes (`ArrayBuffer`)

**Response** `200 OK`
- `Content-Type: application/pdf`
- Body: Processed PDF bytes

**Error Responses**
| Status | Body | Cause |
|---|---|---|
| `400` | `{"error": "No PDF data provided"}` | Empty request body |
| `403` | `{"error": "Origin not allowed"}` | CORS origin mismatch |
| `500` | `{"error": "Processing failed"}` | Server-side processing error |

**CORS Preflight** `OPTIONS /api/process-download`
- Returns `204 No Content` with CORS headers
- `Access-Control-Max-Age: 86400` (24h cache)

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `ALLOWED_ORIGIN` | Yes | `*` | Frontend origin for CORS (e.g., `https://zero-pdf.netlify.app`) |
| `PORT` | No | `3000` | Server port |
| `NODE_ENV` | No | `development` | Environment mode |
| `NEXT_PUBLIC_API_URL` | Frontend only | — | URL of the API server for large file fallback |

---

## Client-Side Usage

The API is only called as a fallback when the PDF exceeds **80MB** and client-side WASM processing may run out of memory:

```typescript
// Only called for files > 80MB
const response = await fetch(`${apiUrl}/api/process-download`, {
  method: "POST",
  headers: { "Content-Type": "application/octet-stream" },
  body: pdfArrayBuffer, // raw bytes
});
const processedPdf = await response.arrayBuffer();
```

For files ≤80MB, all processing happens client-side via MuPDF WASM — no network requests.
