"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X, FileText, BookOpen, Layers, Loader2, AlertCircle } from "lucide-react";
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
    const [prefersReduced, setPrefersReduced] = useState(false);
    const [processingMessage, setProcessingMessage] = useState("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        setPrefersReduced(mq.matches);
        const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
        mq.addEventListener("change", handler);
        return () => mq.removeEventListener("change", handler);
    }, []);

    const handleClose = () => {
        if (!isProcessing) {
            setDownloadModalOpen(false);
            setError(null);
        }
    };

    const handleDownload = async () => {
        if (!rawBuffer) return;

        setError(null);
        setProcessing(true, 0);
        setProcessingMessage("Processing PDF...");

        try {
            let result: ArrayBuffer;
            const onProgress = (progress: number) => {
                setProcessing(true, progress);
                setProcessingMessage(`Processing... ${progress}%`);
            };

            if (selected === "color") {
                result = await applyColorTint(rawBuffer, selectedPreset, onProgress);
            } else if (selected === "book") {
                result = await applyBookLayout(rawBuffer, onProgress);
            } else {
                result = await applyBoth(rawBuffer, selectedPreset, onProgress);
            }

            downloadFile(new Uint8Array(result));
            setDownloadModalOpen(false);
        } catch (err: any) {
            console.error("Download failed:", err);
            setError(err.message || "Processing failed. Please try again.");
        } finally {
            setProcessing(false, 0);
        }
    };

    const downloadFile = (data: Uint8Array) => {
        const blob = new Blob([data as BlobPart], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const baseName = fileName.replace(/\.pdf$/i, "");
        const suffix = selected === "color"
            ? `-tint-${selectedPreset.id}`
            : selected === "book"
                ? "-book"
                : `-tint-${selectedPreset.id}-book`;

        const a = document.createElement("a");
        a.href = url;
        a.download = `${baseName}${suffix}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const options = [
        {
            key: "color",
            icon: FileText,
            label: "Color tinted PDF",
            desc: `Baked-in ${selectedPreset.name} theme`,
            disabled: false,
        },
        {
            key: "book",
            icon: BookOpen,
            label: "Book layout only",
            desc: "Two pages per sheet format",
            disabled: !hasUsedBookMode,
            tooltip: "Open book mode first to enable this",
        },
        {
            key: "both",
            icon: Layers,
            label: "Tinted Book Layout",
            desc: "Combined color and book format",
            disabled: !hasUsedBookMode,
            tooltip: "Open book mode first to enable this",
        },
    ];

    if (!isDownloadModalOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                className="fixed inset-0 z-[100] flex items-center justify-center p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.2 }}
            >
                <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={handleClose} />

                <motion.div
                    className="relative w-full max-w-md bg-[var(--bg-card)] rounded-3xl border border-white/10 shadow-2xl overflow-hidden"
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    transition={prefersReduced ? { duration: 0 } : { type: "spring", damping: 25, stiffness: 200 }}
                >
                    <div className="p-6 border-b border-white/10 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <Download className="text-amber-500" size={22} />
                            Download Options
                        </h2>
                        <button onClick={handleClose} className="p-1.5 rounded-full hover:bg-white/10 text-white/60 transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="p-6 space-y-3">
                        {error && (
                            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex gap-3 text-red-500 text-xs items-center mb-4">
                                <AlertCircle size={16} className="shrink-0" />
                                <p>{error}</p>
                            </div>
                        )}

                        {options.map((opt) => {
                            const Icon = opt.icon;
                            const isActive = selected === opt.key && !opt.disabled;
                            return (
                                <button
                                    key={opt.key}
                                    onClick={() => !opt.disabled && setSelected(opt.key as DownloadOption)}
                                    disabled={opt.disabled || isProcessing}
                                    className={`w-full group relative flex items-start gap-4 p-4 rounded-2xl border-2 transition-all duration-300 text-left ${isActive ? "border-amber-500 bg-amber-500/5" : "border-white/5 bg-white/5 hover:border-white/20"
                                        } ${opt.disabled || isProcessing ? "opacity-40 grayscale cursor-not-allowed" : "cursor-pointer"}`}
                                >
                                    <div className={`mt-1 p-2 rounded-xl transition-colors ${isActive ? "bg-amber-500 text-white" : "bg-white/5 text-white/40 group-hover:text-white/60"}`}>
                                        <Icon size={18} />
                                    </div>
                                    <div className="flex-1">
                                        <p className={`text-sm font-bold transition-colors ${isActive ? "text-amber-500" : "text-white group-hover:text-amber-500/80"}`}>
                                            {opt.label}
                                        </p>
                                        <p className="text-[11px] text-white/50 mt-0.5">{opt.desc}</p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    <AnimatePresence mode="wait">
                        {isProcessing && (
                            <motion.div
                                key="processing"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="px-6 pb-6"
                            >
                                <div className="space-y-3">
                                    <div className="flex justify-between text-[10px] font-bold text-amber-500 px-1 uppercase tracking-wider">
                                        <span>{processingMessage}</span>
                                        <span>{processingProgress}%</span>
                                    </div>

                                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.4)]"
                                            animate={{ width: `${processingProgress}%` }}
                                            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="p-6 pt-2 flex gap-3">
                        <button
                            onClick={handleClose}
                            className="flex-1 py-3 rounded-2xl text-xs font-bold text-white/40 hover:text-white hover:bg-white/5 transition-all"
                            disabled={isProcessing}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleDownload}
                            disabled={isProcessing}
                            className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-lg shadow-amber-500/20 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isProcessing ? (
                                <Loader2 className="animate-spin" size={16} />
                            ) : (
                                <Download size={16} />
                            )}
                            {isProcessing ? "Wait..." : "Download"}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
