# Zero-PDF

A high-performance, browser-based PDF reader with eye-comfort color themes, book mode, and zero data retention.

![Processing Architecture](public/assets/processing-flow.png)

## Features

- **Isolated Web Worker Processing**: Uses a standalone Web Worker (`public/workers/pdf.worker.js`) for MuPDF WASM, ensuring the main UI thread stays responsive and bypassing bundler conflicts.
- **Network Optimization**: Offloads PDF.js character maps (cmaps) and standard fonts to a public CDN, reducing request volume to Netlify by ~80%.
- **CSR-First Strategy**: PDFs up to 80MB are processed entirely on the client, saving server costs and ensuring privacy.
- **Eye-Comfort Themes**: Six research-backed tints + custom color picker with brightness/intensity controls.
- **Book Mode**: Two-page spread with smooth page-turn animations.
- **Zero Data Retention**: No files are ever stored. No account required.

## Tech Stack

- **Frontend**: Next.js 16, TypeScript, Tailwind CSS v4, Framer Motion, Zustand.
- **PDF Engine**: PDF.js (Viewing) + MuPDF WASM (Baking/Processing via Web Worker).
- **Backend Proxy**: Next.js Edge Runtime Proxy for secure backend communication.
- **Backend Service**: Node.js streaming container with concurrency management (for files > 80MB).

## Environment Variables

### Frontend (Vercel/Netlify)
- `RAILWAY_API_URL`: The URL of your backend processing container (e.g., Railway).
- `INTERNAL_SECRET`: A shared secret to authenticate the proxy to the backend.

### Backend (Railway/Fly.io)
- `INTERNAL_SECRET`: Must match the frontend secret exactly.
- `ALLOWED_ORIGIN`: Your frontend domain (e.g., `https://zero-pdf.vercel.app`).

## Deployment

### 1. Frontend (Next.js)
Deploy to Vercel or Netlify. The app uses COOP/COEP headers (configured in `next.config.ts`) to enable `SharedArrayBuffer` for MuPDF WASM.

### 2. Backend (Processing Service)
Deploy the provided `Dockerfile` to a container service like Railway.
- **Concurrency Guard**: Limits simultaneous heavy jobs to 2 active + 8 queued to prevent OOM kills.

## Local Development

```bash
git clone <repo-url>
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start reading.

## License

MIT
