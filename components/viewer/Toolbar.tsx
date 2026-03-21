"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import {
    ChevronLeft,
    ChevronRight,
    ZoomIn,
    ZoomOut,
    Layout,
    BookOpen,
    Palette,
    Download,
    Menu,
    Sun,
    Moon,
    Upload,
    FileText,
} from "lucide-react";
import { useSessionStore } from "@/lib/store/session";

export default function Toolbar() {
    const router = useRouter();
    const {
        currentPage,
        totalPages,
        zoom,
        viewMode,
        zoomIn,
        zoomOut,
        setZoom,
        setViewMode,
        nextPage,
        prevPage,
        setCurrentPage,
        isColorPickerOpen,
        setColorPickerOpen,
        pdfDarkMode,
        setPdfDarkMode,
        isSidebarOpen,
        setSidebarOpen,
        reset,
    } = useSessionStore();

    const [pageInput, setPageInput] = useState(String(currentPage));

    const handlePageSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const page = parseInt(pageInput, 10);
        if (!isNaN(page) && page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        } else {
            setPageInput(String(currentPage));
        }
    };

    const handleNewUpload = () => {
        reset();
        router.push("/");
    };

    // Sync page input when currentPage changes
    if (pageInput !== String(currentPage) && typeof document !== "undefined" && document.activeElement?.tagName !== "INPUT") {
        setPageInput(String(currentPage));
    }

    return (
        <motion.header
            className="sticky top-0 z-50 flex items-center justify-between px-4 py-2.5 border-b"
            style={{
                background: "var(--bg-toolbar)",
                borderColor: "var(--border-subtle)"
            }}
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
        >
            {/* Left: Sidebar + Logo + New */}
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setSidebarOpen(!isSidebarOpen)}
                    className={`p-2 rounded-lg transition-colors ${isSidebarOpen
                        ? "bg-amber-500 text-white"
                        : "hover:bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                        }`}
                    aria-label="Toggle Sidebar"
                    title="Toggle Sidebar"
                >
                    <Menu size={20} />
                </button>
                <div className="flex items-center gap-2 ml-1">
                    <Image src="/logo.png" alt="Zero-PDF" width={28} height={28} />
                    <span className="text-sm font-bold hidden sm:inline text-white">Zero-PDF</span>
                </div>
                <button
                    onClick={handleNewUpload}
                    className="p-2 rounded-lg hover:bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors"
                    title="Upload new PDF"
                >
                    <Upload size={18} />
                </button>
            </div>

            {/* Center: Navigation & Zoom */}
            <div className="flex items-center gap-1 sm:gap-3">
                <button
                    onClick={prevPage}
                    className="p-1.5 rounded-lg hover:bg-[var(--bg-surface)] text-[var(--text-secondary)] disabled:opacity-30"
                    disabled={currentPage <= 1}
                    aria-label="Previous page"
                >
                    <ChevronLeft size={18} />
                </button>

                <form onSubmit={handlePageSubmit} className="flex items-center gap-1.5">
                    <input
                        type="text"
                        value={pageInput}
                        onChange={(e) => setPageInput(e.target.value)}
                        className="w-12 text-center text-sm bg-[var(--bg-surface)] rounded-lg px-2 py-1 border border-[var(--border-subtle)] outline-none focus:border-amber-500 text-white"
                        aria-label="Current page"
                    />
                    <span className="text-xs text-[var(--text-muted)]">of {totalPages}</span>
                </form>

                <button
                    onClick={nextPage}
                    className="p-1.5 rounded-lg hover:bg-[var(--bg-surface)] text-[var(--text-secondary)] disabled:opacity-30"
                    disabled={currentPage >= totalPages}
                    aria-label="Next page"
                >
                    <ChevronRight size={18} />
                </button>

                <div className="w-px h-5 bg-[var(--border-subtle)] mx-1 hidden sm:block" />

                <div className="hidden sm:flex items-center gap-1">
                    <button onClick={zoomOut} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface)]" disabled={zoom <= 25}>
                        <ZoomOut size={16} />
                    </button>
                    <button onClick={() => setZoom(100)} className="text-xs px-2 py-1 rounded-lg hover:bg-[var(--bg-surface)] min-w-[3rem] text-center font-medium">
                        {zoom}%
                    </button>
                    <button onClick={zoomIn} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface)]" disabled={zoom >= 400}>
                        <ZoomIn size={16} />
                    </button>
                </div>

                <div className="w-px h-5 bg-[var(--border-subtle)] mx-1 hidden sm:block" />

                <div className="hidden sm:flex items-center bg-[var(--bg-surface)] rounded-lg p-0.5">
                    <button
                        onClick={() => setViewMode("single")}
                        className={`p-1.5 rounded-md text-xs flex items-center gap-1 transition-all ${viewMode === "single" ? "bg-white/10 text-white shadow-sm" : "text-[var(--text-muted)] hover:text-white"
                            }`}
                    >
                        <FileText size={14} />
                        <span className="hidden lg:inline">Single</span>
                    </button>
                    <button
                        onClick={() => setViewMode("book")}
                        className={`p-1.5 rounded-md text-xs flex items-center gap-1 transition-all ${viewMode === "book" ? "bg-white/10 text-white shadow-sm" : "text-[var(--text-muted)] hover:text-white"
                            }`}
                    >
                        <BookOpen size={14} />
                        <span className="hidden lg:inline">Book</span>
                    </button>
                </div>
            </div>

            {/* Right: Mode Toggles & Download */}
            <div className="flex items-center gap-1.5">
                {/* Dark Mode Toggle */}
                <button
                    onClick={() => setPdfDarkMode(!pdfDarkMode)}
                    className={`p-2 rounded-lg transition-all ${pdfDarkMode
                        ? "bg-amber-500/10 text-amber-500 shadow-[0_0_0_2px_var(--accent-amber)]"
                        : "hover:bg-[var(--bg-surface)] text-[var(--text-secondary)] opacity-60 hover:opacity-100"
                        }`}
                    title="Toggle dark mode"
                    aria-label="Toggle dark mode"
                >
                    {pdfDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                </button>

                <button
                    onClick={() => setColorPickerOpen(true)}
                    className={`p-2 rounded-lg transition-colors ${isColorPickerOpen
                        ? "bg-amber-500 text-white"
                        : "hover:bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                        }`}
                    title="Color Tints"
                    aria-label="Color Tints"
                >
                    <Palette size={18} />
                </button>

                <button
                    onClick={() => useSessionStore.getState().setDownloadModalOpen(true)}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-[var(--text-secondary)] hover:text-white transition-colors border border-white/5"
                    title="Download options"
                >
                    <Download size={18} />
                </button>
            </div>
        </motion.header>
    );
}
