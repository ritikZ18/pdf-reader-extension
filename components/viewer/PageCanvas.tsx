"use client";

import { useRef, useEffect, useState } from "react";
import { useSessionStore, getDarkModeFilter } from "@/lib/store/session";
import { loadPDFDocument, renderPageToCanvas, PDFDocumentProxy } from "@/lib/pdf-helpers";

interface PageCanvasProps {
    pageNumber: number;
    zoom: number;
    className?: string;
    showPageNumber?: boolean;
}

export default function PageCanvas({
    pageNumber,
    zoom,
    className = "",
    showPageNumber = true,
}: PageCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { rawBuffer, selectedPreset, pdfDarkMode, darkBrightness, darkContrast, darkSepia } = useSessionStore();
    const [isRendering, setIsRendering] = useState(true);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
    const pdfDocRef = useRef<PDFDocumentProxy | null>(null);
    const renderTaskRef = useRef<any>(null);

    useEffect(() => {
        let isCancelled = false;

        async function render() {
            if (!rawBuffer || !canvasRef.current) return;

            // Cancel any existing render task on this canvas before starting a new one
            if (renderTaskRef.current) {
                try {
                    renderTaskRef.current.cancel();
                } catch (e) {
                    // Ignore cancellation errors
                }
                renderTaskRef.current = null;
            }

            setIsRendering(true);
            try {
                if (!pdfDocRef.current) {
                    pdfDocRef.current = await loadPDFDocument(rawBuffer);
                }

                if (isCancelled) return;

                const { renderTask, dimensions: dims } = await renderPageToCanvas(
                    pdfDocRef.current,
                    pageNumber,
                    canvasRef.current,
                    zoom
                );

                renderTaskRef.current = renderTask;
                setDimensions(dims);

                // Wait for the render task to complete
                await renderTask.promise;

                if (!isCancelled) {
                    setIsRendering(false);
                    renderTaskRef.current = null;
                }
            } catch (err: any) {
                // PDF.js throws a RenderingCancelledException which we should ignore
                if (err.name !== "RenderingCancelledException") {
                    console.error("Failed to render page:", err);
                }
            }
        }

        render();

        return () => {
            isCancelled = true;
            if (renderTaskRef.current) {
                try {
                    renderTaskRef.current.cancel();
                } catch (e) {
                    // Ignore
                }
            }
        };
    }, [
        rawBuffer,
        pageNumber,
        zoom,
        selectedPreset,
        pdfDarkMode,
        darkBrightness,
        darkContrast,
        darkSepia
    ]);

    // Combined filter logic
    const finalFilter = pdfDarkMode
        ? `${getDarkModeFilter(darkBrightness, darkContrast, darkSepia)} ${selectedPreset.cssFilter}`
        : selectedPreset.cssFilter;

    return (
        <div
            className={`relative inline-block transition-all duration-300 ${className}`}
            style={{
                filter: finalFilter,
                width: dimensions ? `${dimensions.width}px` : "auto",
                height: dimensions ? `${dimensions.height}px` : "auto",
            }}
        >
            {isRendering && (
                <div
                    className="absolute inset-0 skeleton"
                    style={{
                        width: dimensions.width || 600,
                        height: dimensions.height || 800,
                    }}
                />
            )}
            <canvas
                ref={canvasRef}
                className="block rounded-lg shadow-2xl"
                style={{ opacity: isRendering ? 0 : 1, transition: "opacity 300ms" }}
            />

            {/* Page number badge */}
            {showPageNumber && !isRendering && (
                <div
                    style={{
                        position: "absolute",
                        bottom: 12,
                        left: "50%",
                        transform: "translateX(-50%)",
                        background: "rgba(0, 0, 0, 0.6)",
                        backdropFilter: "blur(8px)",
                        color: "rgba(255, 255, 255, 0.85)",
                        fontSize: 12,
                        fontWeight: 500,
                        padding: "4px 14px",
                        borderRadius: 20,
                        letterSpacing: "0.05em",
                        pointerEvents: "none",
                        userSelect: "none",
                        zIndex: 10,
                    }}
                >
                    {pageNumber}
                </div>
            )}
        </div>
    );
}
