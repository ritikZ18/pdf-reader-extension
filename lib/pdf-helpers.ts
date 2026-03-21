import * as pdfjsLib from "pdfjs-dist";

// Configure PDF.js worker — serve locally to avoid COOP/COEP cross-origin blocks
if (typeof window !== "undefined") {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
}

export type PDFDocumentProxy = pdfjsLib.PDFDocumentProxy;

/**
 * Load a PDF document from an ArrayBuffer
 */
export async function loadPDFDocument(
    buffer: ArrayBuffer
): Promise<pdfjsLib.PDFDocumentProxy> {
    // Clone the buffer — PDF.js detaches/transfers the original,
    // making it unusable for subsequent reads from Zustand store
    const copy = buffer.slice(0);
    const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(copy),
        cMapUrl: "/cmaps/",
        cMapPacked: true,
    });
    return await loadingTask.promise;
}


/**
 * Render a PDF page to a canvas and return it as a data URL thumbnail
 */
export async function renderPageThumbnail(
    pdfDoc: pdfjsLib.PDFDocumentProxy,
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
 */
export async function renderPageToCanvas(
    pdfDoc: pdfjsLib.PDFDocumentProxy,
    pageNum: number,
    canvas: HTMLCanvasElement,
    zoom: number = 100
): Promise<{ width: number; height: number }> {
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

    await page.render({
        canvasContext: ctx,
        viewport,
        canvas: canvas,
    }).promise;

    return {
        width: viewport.width / dpr,
        height: viewport.height / dpr,
    };
}
