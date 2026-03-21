# ChromaRead

A lightweight, browser-based PDF reader with eye-comfort color themes, book mode, and zero data retention.

## Features

- Upload any PDF — no file size limit
- Six research-backed eye-comfort tints that reduce blue light
- Custom tint color picker with brightness and intensity controls
- Dark mode for the PDF canvas with contrast and brightness tuning
- Book mode — two-page spread with page-turn animation
- Download your PDF with tint baked in, book layout, or both
- No account required. No files stored. No tracking.

## Tech stack

Next.js 15 · TypeScript · Tailwind CSS v4 · PDF.js (pdfjs-dist) · MuPDF WASM (mupdf npm) · Framer Motion · Zustand

## Getting started

git clone <repo-url>
cd chromaread
npm install
npm run dev

Then open http://localhost:3000.

## Environment variables

- `ALLOWED_ORIGIN`: Optional. Default: `*`. Used in the API service to restrict CORS access to specific frontend URLs.
- `NEXT_PUBLIC_API_URL`: Optional. Default: `""`. URL of the external API service used for heavy PDF processing (fallback for large files).

## Deployment

Frontend: deploy to Vercel via GitHub integration. The Next.js app requires COOP/COEP headers for WASM — these are set in next.config.ts and work on Vercel automatically.

API service (/api/process-download): this is a stateless Docker container. Deploy it to Railway or Fly.io. Set ALLOWED_ORIGIN to your frontend URL. No disk or database needed — all processing is in-memory.

## License

MIT
