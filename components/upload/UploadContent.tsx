"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Preloader from "@/components/Preloader";
import DropZone from "@/components/upload/DropZone";
import ColorPickerModal from "@/components/modals/ColorPickerModal";
import { useSessionStore } from "@/lib/store/session";
import { loadPDFDocument, renderPageThumbnail } from "@/lib/pdf-helpers";
import Image from "next/image";

export default function UploadContent() {
    const router = useRouter();
    const { setFile, setThumbnail, pageThumbnail, isLoading, setLoading } =
        useSessionStore();
    const [showPicker, setShowPicker] = useState(false);

    const handleFileAccepted = useCallback(
        async (file: File) => {
            setLoading(true);

            try {
                const buffer = await file.arrayBuffer();
                const pdfDoc = await loadPDFDocument(buffer);
                const totalPages = pdfDoc.numPages;

                // Store in Zustand
                setFile(buffer, file.name, totalPages);

                // Render thumbnail of page 1
                const thumb = await renderPageThumbnail(pdfDoc, 1, 400);
                setThumbnail(thumb);

                setLoading(false);
                setShowPicker(true);
            } catch (err) {
                console.error("Failed to parse PDF:", err);
                setLoading(false);
            }
        },
        [setFile, setThumbnail, setLoading]
    );

    const handlePickerClose = () => {
        setShowPicker(false);
        router.push("/viewer");
    };

    return (
        <Preloader>
            <div className="flex-1 flex flex-col min-h-screen">
                {/* Header */}
                <header className="flex items-center gap-3 px-6 py-4">
                    <Image src="/logo.png" alt="Zero-PDF" width={36} height={36} />
                    <h1
                        className="text-lg font-bold tracking-tight"
                        style={{
                            background: "linear-gradient(135deg, #F59E0B, #F97316)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                        }}
                    >
                        Zero-PDF
                    </h1>
                </header>

                {/* Upload Zone */}
                <DropZone onFileAccepted={handleFileAccepted} isLoading={isLoading} />

                {/* Footer */}
                <footer className="py-4 text-center text-xs text-[var(--text-muted)] text-white">
                    Your files never leave your browser. Zero storage. Zero tracking.
                </footer>
            </div>

            {/* Color Picker Modal */}
            <ColorPickerModal
                isOpen={showPicker}
                onClose={handlePickerClose}
                thumbnail={pageThumbnail}
            />
        </Preloader>
    );
}
