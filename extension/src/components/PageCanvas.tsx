import { useEffect, useRef, useState } from "react";
import { buildAccessibilityFilter, useSessionStore } from "@/store/session";
import { loadPDFDocument, PDFDocumentProxy, renderPageToCanvas } from "@/utils/pdf-helpers";

interface PageCanvasProps {
  pageNumber: number;
  zoom: number;
  className?: string;
  showPageNumber?: boolean;
}

export default function PageCanvas({ pageNumber, zoom, className = "", showPageNumber = true }: PageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pdfDocRef = useRef<PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<any>(null);
  const { rawBuffer, selectedPreset, accessibilitySettings } = useSessionStore();
  const [isRendering, setIsRendering] = useState(true);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const accessibilityFilter = buildAccessibilityFilter(accessibilitySettings);
  const pageFilter = [selectedPreset.cssFilter, accessibilityFilter]
    .filter((filter) => filter && filter !== "none")
    .join(" ");

  useEffect(() => {
    pdfDocRef.current = null;
  }, [rawBuffer]);

  useEffect(() => {
    let isCancelled = false;

    async function render() {
      if (!rawBuffer || !canvasRef.current) return;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // PDF.js cancellation can throw after a task has already settled.
        }
        renderTaskRef.current = null;
      }

      setIsRendering(true);
      try {
        if (!pdfDocRef.current) pdfDocRef.current = await loadPDFDocument(rawBuffer);
        if (isCancelled || !canvasRef.current) return;
        const { renderTask, dimensions: dims } = await renderPageToCanvas(pdfDocRef.current, pageNumber, canvasRef.current, zoom);
        renderTaskRef.current = renderTask;
        setDimensions(dims);
        await renderTask.promise;
        if (!isCancelled) {
          setIsRendering(false);
          renderTaskRef.current = null;
        }
      } catch (error: any) {
        if (error?.name !== "RenderingCancelledException") console.error("Failed to render page", error);
      }
    }

    render();
    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Ignore cancellation during unmount.
        }
      }
    };
  }, [rawBuffer, pageNumber, zoom, selectedPreset]);

  return (
    <div
      className={`page-canvas-wrap preset-${selectedPreset.id} ${className}`}
      style={{ filter: pageFilter || "none", width: dimensions.width || undefined, height: dimensions.height || undefined }}
    >
      {isRendering && <div className="skeleton page-skeleton" style={{ width: dimensions.width || 600, height: dimensions.height || 800 }} />}
      <canvas ref={canvasRef} className="page-canvas" style={{ opacity: isRendering ? 0 : 1 }} />
      {showPageNumber && !isRendering && <span className="page-badge">{pageNumber}</span>}
    </div>
  );
}
