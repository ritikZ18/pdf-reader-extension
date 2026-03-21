# Zero-PDF — Architecture

## Overview

Zero-PDF is a zero-persistence, fully client-side PDF reader. No database, no file storage — everything is processed in-memory and discarded on page refresh.

```mermaid
graph TB
    subgraph Browser["Browser (Client)"]
        Upload["Upload Zone<br/>Drag & Drop / File Picker"]
        Store["Zustand Store<br/>(Memory Only)"]
        Viewer["PDF Viewer<br/>Single / Book Mode"]
        PDFJS["PDF.js<br/>Canvas Rendering"]
        Filter["CSS Filter Layer<br/>(Color Tints)"]
        MuPDF["MuPDF WASM<br/>(Lazy Loaded)"]
    end

    subgraph Server["API Server (Railway)"]
        API["POST /api/process-download<br/>Stateless PDF Processing"]
        Health["GET /api/health"]
    end

    Upload -->|ArrayBuffer| Store
    Store -->|Page Data| PDFJS
    PDFJS -->|Canvas| Viewer
    Filter -->|CSS filter prop| Viewer
    Store -->|Preset| Filter
    Viewer -->|Download Request| MuPDF
    MuPDF -->|"Files >80MB"| API
    API -->|Processed PDF| Browser
```

## Component Architecture

```mermaid
graph TD
    Layout["layout.tsx<br/>Root Layout + Inter Font"]
    
    subgraph Upload["Upload Flow"]
        Page["page.tsx<br/>(dynamic import)"]
        UC["UploadContent.tsx"]
        Preloader["Preloader.tsx<br/>(3s Loading)"]
        DropZone["DropZone.tsx"]
        ColorPicker["ColorPickerModal.tsx"]
    end

    subgraph ViewerFlow["Viewer Flow"]
        VP["viewer/page.tsx"]
        Toolbar["Toolbar.tsx"]
        SPV["SinglePageView.tsx"]
        BMV["BookModeView.tsx"]
        PC["PageCanvas.tsx"]
        DM["DownloadModal.tsx"]
    end

    subgraph State["State & Libs"]
        Session["session.ts<br/>(Zustand)"]
        Presets["presets.ts<br/>(6 Color Presets)"]
        Helpers["pdf-helpers.ts<br/>(PDF.js Wrapper)"]
    end

    Layout --> Page
    Page --> UC
    UC --> Preloader
    UC --> DropZone
    UC --> ColorPicker
    
    Layout --> VP
    VP --> Toolbar
    VP --> SPV
    VP --> BMV
    SPV --> PC
    BMV --> PC
    VP --> DM
    VP --> ColorPicker

    UC --> Session
    VP --> Session
    Session --> Presets
    PC --> Helpers
```

## Data Flow

1. **Upload**: User drops PDF → read as `ArrayBuffer` → store in Zustand (memory)
2. **Parse**: PDF.js loads the document → extract page count → render page 1 thumbnail
3. **Color Selection**: User picks a preset → stored in Zustand → applied as CSS `filter` on canvas wrapper
4. **Viewing**: PDF.js renders pages to `<canvas>` elements with DPI-aware scaling
5. **Download**: MuPDF WASM (lazy-loaded ~5MB) processes the PDF client-side. Falls back to server API for files >80MB
6. **Session End**: Page refresh = all data gone. No localStorage, no cookies, no persistence.

## Key Design Decisions

| Decision | Rationale |
|---|---|
| CSS `filter` for color tints | Zero cost — no re-render needed, pure GPU |
| No Web Worker for PDF.js | PDF.js CDN worker handles threading internally |
| Dynamic imports for viewer | Keeps upload page bundle tiny (~50KB) |
| `pdfjs-dist` CDN worker | More reliable than bundling with Turbopack |
| Zustand without persistence | Ephemeral by design — zero trace |
| MuPDF lazy-loaded | 5MB WASM binary only needed for download |

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion |
| PDF Rendering | pdfjs-dist (canvas) |
| PDF Processing | MuPDF WASM (download only) |
| State | Zustand (memory only) |
| Icons | lucide-react |
| Frontend Deploy | Netlify |
| API Deploy | Railway (Docker) |
