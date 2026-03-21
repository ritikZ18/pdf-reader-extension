"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X, FileText, BookOpen, Layers } from "lucide-react";
import { useSessionStore } from "@/lib/store/session";
import { applyColorTint, applyBookLayout, applyBoth } from "@/lib/pdf/processing";

type DownloadOption = "color" | "book" | "both";

export default function DownloadModal() {
    const {
        isDownloadModalOpen,
        setDownloadModalOpen,
        selectedPreset,
        hasUsedBookMode,
        rawBuffer,
        fileName,
        isProcessing,
        processingProgress,
        setProcessing,
    } = useSessionStore();

    const [selected, setSelected] = useState<DownloadOption>("color");

    const handleClose = () => {
        if (!isProcessing) {
            setDownloadModalOpen(false);
        }
    };

    const handleDownload = async () => {
        if (!rawBuffer) return;

        setProcessing(true, 0);

        try {
            const fileSize = rawBuffer.byteLength;
            const isLargeFile = fileSize > 80 * 1024 * 1024; // 80MB

            if (isLargeFile) {
                // Fallback to server-side processing
                await processServerSide(rawBuffer, selected);
            } else {
                // Client-side processing
                await processClientSide(rawBuffer, selected);
            }
        } catch (err) {
            console.error("Download processing failed:", err);
        } finally {
            setProcessing(false);
            setDownloadModalOpen(false);
        }
    };

    const processClientSide = async (
        buffer: ArrayBuffer,
        option: DownloadOption
    ) => {
        let processedBuffer: ArrayBuffer;

        if (option === "color") {
            processedBuffer = await applyColorTint(buffer, selectedPreset, (p) =>
                setProcessing(true, p)
            );
        } else if (option === "book") {
            processedBuffer = await applyBookLayout(buffer, (p) =>
                setProcessing(true, p)
            );
        } else {
            processedBuffer = await applyBoth(buffer, selectedPreset, (p) =>
                setProcessing(true, p)
            );
        }

        // Create download blob
        const blob = new Blob([processedBuffer], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);

        // Generate filename
        const baseName = fileName.replace(/\.pdf$/i, "");
        const suffix =
            option === "color"
                ? `-zeropdf-${selectedPreset.id}`
                : option === "book"
                    ? `-zeropdf-book`
                    : `-zeropdf-${selectedPreset.id}-book`;
        const downloadName = `${baseName}${suffix}.pdf`;

        // Trigger download
        const a = document.createElement("a");
        a.href = url;
        a.download = downloadName;
        a.click();

        // Cleanup
        URL.revokeObjectURL(url);
        setProcessing(true, 100);
    };

    const processServerSide = async (
        buffer: ArrayBuffer,
        option: DownloadOption
    ) => {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";

        setProcessing(true, 10);

        const response = await fetch(`${apiUrl}/api/process-download`, {
            method: "POST",
            headers: {
                "Content-Type": "application/octet-stream",
                "X-Preset-Id": selectedPreset.id,
                "X-Download-Option": option,
            },
            body: buffer,
        });

        if (!response.ok) {
            throw new Error("Server processing failed");
        }

        setProcessing(true, 80);

        const processedBuffer = await response.arrayBuffer();
        const blob = new Blob([processedBuffer], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);

        const baseName = fileName.replace(/\.pdf$/i, "");
        const suffix =
            option === "color"
                ? `-zeropdf-${selectedPreset.id}`
                : option === "book"
                    ? `-zeropdf-book`
                    : `-zeropdf-${selectedPreset.id}-book`;

        const a = document.createElement("a");
        a.href = url;
        a.download = `${baseName}${suffix}.pdf`;
        a.click();

        URL.revokeObjectURL(url);
        setProcessing(true, 100);
    };

    const options: {
        key: DownloadOption;
        icon: typeof FileText;
        label: string;
        desc: string;
        disabled: boolean;
        tooltip?: string;
    }[] = [
            {
                key: "color",
                icon: FileText,
                label: "Color tinted PDF only",
                desc: `PDF with ${selectedPreset.name} filter baked into pages`,
                disabled: false,
            },
            {
                key: "book",
                icon: BookOpen,
                label: "Book layout PDF only",
                desc: "Two pages per sheet, print-ready",
                disabled: !hasUsedBookMode,
                tooltip: "Open book mode first to enable this",
            },
            {
                key: "both",
                icon: Layers,
                label: "Both (color + book layout combined)",
                desc: "Color tinted in book layout format",
                disabled: !hasUsedBookMode,
                tooltip: "Open book mode first to enable this",
            },
        ];

    return (
        <AnimatePresence>
            {isDownloadModalOpen && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    {/* Backdrop */}
                    <motion.div
                        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                        onClick={handleClose}
                    />

                    {/* Modal */}
                    <motion.div
                        className="relative z-10 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    >
                        {/* Close button */}
                        <button
                            onClick={handleClose}
                            className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                            disabled={isProcessing}
                        >
                            <X size={18} className="text-gray-400" />
                        </button>

                        {/* Header */}
                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <Download size={20} className="text-amber-500" />
                                Download your PDF
                            </h2>
                        </div>

                        {/* Options */}
                        <div className="flex flex-col gap-3 mb-6">
                            {options.map((opt) => {
                                const Icon = opt.icon;
                                return (
                                    <button
                                        key={opt.key}
                                        onClick={() => !opt.disabled && setSelected(opt.key)}
                                        disabled={opt.disabled}
                                        className={`relative flex items-start gap-3 p-4 rounded-2xl border-2 text-left transition-all duration-200 ${opt.disabled
                                            ? "opacity-40 cursor-not-allowed"
                                            : "cursor-pointer hover:bg-gray-50"
                                            }`}
                                        style={{
                                            borderColor:
                                                selected === opt.key && !opt.disabled
                                                    ? "#F59E0B"
                                                    : "#E5E7EB",
                                            backgroundColor:
                                                selected === opt.key && !opt.disabled
                                                    ? "#FFFBEB"
                                                    : "white",
                                        }}
                                        title={opt.disabled ? opt.tooltip : undefined}
                                    >
                                        <div className="mt-0.5">
                                            <div
                                                className="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                                                style={{
                                                    borderColor:
                                                        selected === opt.key ? "#F59E0B" : "#D1D5DB",
                                                }}
                                            >
                                                {selected === opt.key && !opt.disabled && (
                                                    <motion.div
                                                        className="w-2 h-2 rounded-full bg-amber-500"
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                    />
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <Icon size={16} className="text-gray-600" />
                                                <span className="text-sm font-medium text-gray-900">
                                                    {opt.label}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">{opt.desc}</p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Progress bar */}
                        {isProcessing && (
                            <div className="mb-4">
                                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full rounded-full"
                                        style={{ background: "linear-gradient(135deg, #F59E0B, #F97316)" }}
                                        initial={{ width: "0%" }}
                                        animate={{ width: `${processingProgress}%` }}
                                        transition={{ duration: 0.3 }}
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-2 text-center">
                                    Processing... {processingProgress}%
                                </p>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-3">
                            <button
                                onClick={handleClose}
                                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 transition-colors"
                                disabled={isProcessing}
                            >
                                Cancel
                            </button>
                            <motion.button
                                onClick={handleDownload}
                                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2"
                                style={{ background: "linear-gradient(135deg, #F59E0B, #F97316)" }}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                disabled={isProcessing}
                            >
                                <Download size={16} />
                                {isProcessing ? "Processing..." : "Download"}
                            </motion.button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
