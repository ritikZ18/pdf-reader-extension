# Zero-PDF — Deployment Strategy

## Architecture Overview

```
┌─────────────────────────┐     ┌─────────────────────────┐
│    Netlify (Frontend)   │     │   Railway (API Server)  │
│                         │     │                         │
│  Next.js Static +       │────▶│  Docker Container       │
│  Edge Functions         │     │  node:20-alpine         │
│                         │     │  Port 3001              │
│  COOP/COEP Headers      │     │  Stateless Processing   │
│  via netlify.toml       │     │  1GB Memory Limit       │
└─────────────────────────┘     └─────────────────────────┘
         │                                  │
         ▼                                  ▼
    Users upload PDFs              Only used for files
    (all processing is             >80MB as server-side
     client-side)                  fallback
```

---

## Frontend — Netlify

### Setup

1. **Connect Repository**: Link your GitHub repo to Netlify
2. **Build Settings** (auto-detected from `netlify.toml`):
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Node version: 20

3. **Environment Variables** (set in Netlify dashboard):
   ```
   NEXT_PUBLIC_API_URL=https://your-railway-app.up.railway.app
   ```

4. **Required Plugin**: `@netlify/plugin-nextjs` (already in `netlify.toml`)

### Headers

`netlify.toml` configures these critical headers for WASM support:
```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

### Deploy

```bash
# Option A: Auto-deploy via GitHub push
git push origin main

# Option B: Manual CLI deploy
npx netlify-cli deploy --prod
```

---

## API Server — Railway

### Setup

1. **New Project** → "Deploy from GitHub repo"
2. **Select** the repository
3. **Root Directory**: Set to project root
4. **Dockerfile Path**: `docker/Dockerfile`

### Environment Variables

Set these in Railway dashboard:
```
ALLOWED_ORIGIN=https://your-netlify-site.netlify.app
PORT=3001
NODE_ENV=production
```

### Resource Limits

| Setting | Value |
|---|---|
| Memory | 1GB (handles PDFs up to ~200MB) |
| CPU | Default (shared) |
| Region | US-West (or closest to users) |

### Health Check

Railway auto-detects the health endpoint:
- Path: `/api/health`
- Interval: 30s
- Timeout: 3s

### Pricing

| Tier | Cost | Notes |
|---|---|---|
| Free Trial | $0 | 500 hours/month, sufficient for MVP |
| Hobby | $5/mo | Always-on, custom domains |
| Pro | $20/mo | Team features, priority support |

---

## Docker (Local Development)

```bash
# From project root
cd docker
docker-compose up --build
```

This starts:
- **Web**: `http://localhost:3000` (Next.js frontend)
- **API**: `http://localhost:3001` (Processing server)

### Standalone Docker Run

```bash
# Build
docker build -t zero-pdf-api -f docker/Dockerfile .

# Run with 1GB memory limit
docker run -p 3001:3001 \
  -e ALLOWED_ORIGIN=http://localhost:3000 \
  -e PORT=3001 \
  --memory=1g \
  zero-pdf-api
```

---

## CI/CD Pipeline (Recommended)

```mermaid
graph LR
    Push["Git Push"] --> GH["GitHub Actions"]
    GH --> Lint["Lint + Type Check"]
    Lint --> Build["Build"]
    Build --> Netlify["Deploy Frontend<br/>to Netlify"]
    Build --> Railway["Deploy API<br/>to Railway"]
```

### GitHub Actions Workflow (optional)

```yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
```

Netlify and Railway both support auto-deploy from GitHub — no CI/CD config required for basic setups.

---

## Security Checklist

- [x] CORS restricted to frontend origin only
- [x] No disk writes on server
- [x] No database connections
- [x] No user data stored
- [x] COOP/COEP headers enabled
- [x] Non-root Docker user
- [x] Health check endpoint
- [x] X-Frame-Options: DENY
- [x] X-Content-Type-Options: nosniff
