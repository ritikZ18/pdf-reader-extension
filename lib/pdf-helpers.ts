/**
 * PDF.js Helper Functions
 * 
 * This file contains utilities for loading and rendering PDFs.
 * It uses dynamic imports for pdfjs-dist to prevent SSR (Server-Side Rendering) 
 * errors like "ReferenceError: DOMMatrix is not defined".
 */

export type PDFDocumentProxy = any; // We'll cast to the real type inside functions

async function getPdfjs() {
    if (typeof window === "undefined") return null;
    const pdfjs = await import("pdfjs-dist");
    // Configure worker
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    return pdfjs;
}

/**
 * Load a PDF document from an ArrayBuffer
 */
export async function loadPDFDocument(
    buffer: ArrayBuffer
): Promise<any> {
    const pdfjs = await getPdfjs();
    if (!pdfjs) return null;

    // Clone the buffer — PDF.js detaches/transfers the original,
    // making it unusable for subsequent reads from Zustand store
    const copy = buffer.slice(0);
    const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(copy),
        cMapUrl: "https://unpkg.com/pdfjs-dist@5.5.207/cmaps/",
        cMapPacked: true,
        standardFontDataUrl: "https://unpkg.com/pdfjs-dist@5.5.207/standard_fonts/",
    });
    return await loadingTask.promise;
}


/**
 * Render a PDF page to a canvas and return it as a data URL thumbnail
 */
export async function renderPageThumbnail(
    pdfDoc: any,
    pageNum: number,
    maxWidth: number = 400
): Promise<string> {
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    const scale = maxWidth / viewport.width;
    const scaledViewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = scaledViewport.width;
    canvas.height = scaledViewport.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not get 2D context");

    await page.render({
        canvasContext: ctx,
        viewport: scaledViewport,
        canvas: canvas,
    }).promise;

    return canvas.toDataURL("image/png");
}

/**
 * Render a PDF page to a canvas element at a given zoom level
 * Returns the RenderTask and dimensions
 */
export async function renderPageToCanvas(
    pdfDoc: any,
    pageNum: number,
    canvas: HTMLCanvasElement,
    zoom: number = 100
): Promise<{ renderTask: any; dimensions: { width: number; height: number } }> {
    const page = await pdfDoc.getPage(pageNum);
    const dpr = window.devicePixelRatio || 1;
    const scale = (zoom / 100) * dpr;
    const viewport = page.getViewport({ scale });

    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.style.width = `${viewport.width / dpr}px`;
    canvas.style.height = `${viewport.height / dpr}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not get 2D context");

    const renderTask = page.render({
        canvasContext: ctx,
        viewport,
        canvas: canvas,
    });

    return {
        renderTask,
        dimensions: {
            width: viewport.width / dpr,
            height: viewport.height / dpr,
        },
    };
}
