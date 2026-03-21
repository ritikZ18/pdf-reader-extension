"use client";

import { useRef, useEffect, useState } from "react";
import { useSessionStore } from "@/lib/store/session";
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
    const { rawBuffer, selectedPreset } = useSessionStore();
    const [isRendering, setIsRendering] = useState(true);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
    const pdfDocRef = useRef<PDFDocumentProxy | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function render() {
            if (!rawBuffer || !canvasRef.current) return;

            setIsRendering(true);
            try {
                if (!pdfDocRef.current) {
                    pdfDocRef.current = await loadPDFDocument(rawBuffer);
                }

                if (cancelled) return;

                const dims = await renderPageToCanvas(
                    pdfDocRef.current,
                    pageNumber,
                    canvasRef.current,
                    zoom
                );
                setDimensions(dims);
            } catch (err) {
                console.error("Failed to render page:", err);
            } finally {
                if (!cancelled) setIsRendering(false);
            }
        }

        render();

        return () => {
            cancelled = true;
        };
    }, [rawBuffer, pageNumber, zoom]);

    return (
        <div
            className={`relative ${className}`}
            style={{
                filter: selectedPreset.cssFilter,
                width: dimensions.width || "auto",
                height: dimensions.height || "auto",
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
                    }}
                >
                    {pageNumber}
                </div>
            )}
        </div>
    );
}
