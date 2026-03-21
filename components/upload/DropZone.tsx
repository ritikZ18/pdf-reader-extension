"use client";

import { useCallback, useState, useRef } from "react";
import { motion } from "framer-motion";
import { Upload, FileText } from "lucide-react";

interface DropZoneProps {
    onFileAccepted: (file: File) => void;
    isLoading: boolean;
}

export default function DropZone({ onFileAccepted, isLoading }: DropZoneProps) {
    const [isDragOver, setIsDragOver] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFile = useCallback(
        (file: File) => {
            setError(null);
            if (file.type !== "application/pdf") {
                setError("Only PDF files are accepted");
                return;
            }
            onFileAccepted(file);
        },
        [onFileAccepted]
    );

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragOver(false);
            const file = e.dataTransfer.files[0];
            if (file) handleFile(file);
        },
        [handleFile]
    );

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const handleClick = () => inputRef.current?.click();

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFile(file);
    };

    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center p-8">
                <div className="flex flex-col items-center gap-6">
                    <div className="w-20 h-20 skeleton rounded-2xl" />
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-48 h-5 skeleton" />
                        <div className="w-64 h-4 skeleton" />
                    </div>
                    <div className="preloader-bar-track mt-4">
                        <div className="preloader-bar-fill" />
                    </div>
                    <p className="text-[var(--text-muted)] text-sm animate-pulse">
                        Parsing your PDF...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 flex items-center justify-center p-8">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="w-full max-w-2xl"
            >
                <div
                    onClick={handleClick}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className="interactive relative flex flex-col items-center justify-center gap-6 rounded-3xl border-2 border-dashed p-16 transition-all duration-300"
                    style={{
                        borderColor: isDragOver
                            ? "var(--accent-amber)"
                            : "var(--border-subtle)",
                        background: isDragOver
                            ? "rgba(245, 158, 11, 0.05)"
                            : "var(--bg-card)",
                        boxShadow: isDragOver ? "var(--shadow-glow)" : "none",
                    }}
                >
                    {/* Icon */}
                    <motion.div
                        animate={{
                            y: isDragOver ? -8 : 0,
                            scale: isDragOver ? 1.1 : 1,
                        }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="relative"
                    >
                        <div
                            className="w-20 h-20 rounded-2xl flex items-center justify-center"
                            style={{
                                background: isDragOver
                                    ? "var(--accent-gradient)"
                                    : "var(--bg-surface)",
                            }}
                        >
                            {isDragOver ? (
                                <FileText size={36} className="text-white" />
                            ) : (
                                <Upload size={36} className="text-[var(--text-secondary)]" />
                            )}
                        </div>
                    </motion.div>

                    {/* Text */}
                    <div className="flex flex-col items-center gap-2 text-center">
                        <h2 className="text-xl font-semibold">
                            {isDragOver ? "Drop your PDF here" : "Drop a PDF to get started"}
                        </h2>
                        <p className="text-[var(--text-secondary)] text-sm max-w-sm">
                            Your file stays in your browser — nothing is uploaded or stored.
                            Ever.
                        </p>
                    </div>

                    {/* Browse button */}
                    <button
                        type="button"
                        className="interactive px-6 py-2.5 rounded-xl text-sm font-medium text-white"
                        style={{ background: "var(--accent-gradient)" }}
                    >
                        Browse files
                    </button>

                    {/* Hidden file input */}
                    <input
                        ref={inputRef}
                        type="file"
                        accept="application/pdf"
                        onChange={handleInputChange}
                        className="hidden"
                    />

                    {/* Error */}
                    {error && (
                        <motion.p
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-400 text-sm"
                        >
                            {error}
                        </motion.p>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
