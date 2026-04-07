export type PDFDocumentProxy = any;

async function getPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  const runtime = globalThis.chrome?.runtime;
  pdfjs.GlobalWorkerOptions.workerSrc = runtime?.getURL
    ? runtime.getURL("workers/pdf.worker.min.mjs")
    : "workers/pdf.worker.min.mjs";
  return pdfjs;
}

export async function loadPDFDocument(buffer: ArrayBuffer): Promise<PDFDocumentProxy> {
  const pdfjs = await getPdfjs();
  const copy = buffer.slice(0);
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(copy) });
  return loadingTask.promise;
}

export async function renderPageThumbnail(pdfDoc: PDFDocumentProxy, pageNum: number, maxWidth = 400): Promise<string> {
  const page = await pdfDoc.getPage(pageNum);
  const viewport = page.getViewport({ scale: 1 });
  const scale = maxWidth / viewport.width;
  const scaledViewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = scaledViewport.width;
  canvas.height = scaledViewport.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not get 2D context");
  await page.render({ canvasContext: context, viewport: scaledViewport, canvas }).promise;
  return canvas.toDataURL("image/png");
}

export async function renderPageToCanvas(
  pdfDoc: PDFDocumentProxy,
  pageNum: number,
  canvas: HTMLCanvasElement,
  zoom = 100
): Promise<{ renderTask: any; dimensions: { width: number; height: number } }> {
  const page = await pdfDoc.getPage(pageNum);
  const dpr = window.devicePixelRatio || 1;
  const scale = (zoom / 100) * dpr;
  const viewport = page.getViewport({ scale });
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  canvas.style.width = `${viewport.width / dpr}px`;
  canvas.style.height = `${viewport.height / dpr}px`;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not get 2D context");
  const renderTask = page.render({ canvasContext: context, viewport, canvas });
  return {
    renderTask,
    dimensions: {
      width: viewport.width / dpr,
      height: viewport.height / dpr
    }
  };
}
