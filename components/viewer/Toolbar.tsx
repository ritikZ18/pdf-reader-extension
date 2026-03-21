"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import {
    ZoomIn,
    ZoomOut,
    BookOpen,
    FileText,
    Palette,
    Download,
    Upload,
    ChevronLeft,
    ChevronRight,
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
        setColorPickerOpen,
        setDownloadModalOpen,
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

    const handleModeToggle = () => {
        if (viewMode === "single") {
            // Check if we're on mobile
            if (typeof window !== "undefined" && window.innerWidth < 768) {
                // Show toast for mobile
                const toast = document.createElement("div");
                toast.className = "toast";
                toast.textContent = "Book mode is best on larger screens";
                document.body.appendChild(toast);
                setTimeout(() => toast.remove(), 3000);
                return;
            }
            setViewMode("book");
        } else {
            setViewMode("single");
        }
    };

    // Sync page input when currentPage changes
    if (pageInput !== String(currentPage) && document.activeElement?.tagName !== "INPUT") {
        setPageInput(String(currentPage));
    }

    return (
        <motion.header
            className="sticky top-0 z-40 flex items-center justify-between px-4 py-2.5 border-b"
            style={{
                background: "var(--bg-toolbar)",
                borderColor: "var(--border-subtle)",
            }}
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
        >
            {/* Left: Logo + Upload */}
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                    <Image src="/logo.png" alt="Zero-PDF" width={28} height={28} />
                    <span
                        className="text-sm font-bold hidden sm:inline"
                        style={{
                            background: "linear-gradient(135deg, #F59E0B, #F97316)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                        }}
                    >
                        Zero-PDF
                    </span>
                </div>
                <button
                    onClick={handleNewUpload}
                    className="interactive p-2 rounded-lg hover:bg-[var(--bg-surface)]"
                    title="Upload new PDF"
                >
                    <Upload size={18} className="text-[var(--text-secondary)]" />
                </button>
            </div>

            {/* Center: Navigation + Zoom + Mode */}
            <div className="flex items-center gap-1 sm:gap-3">
                {/* Page nav */}
                <button
                    onClick={prevPage}
                    className="interactive p-1.5 rounded-lg hover:bg-[var(--bg-surface)]"
                    disabled={currentPage <= 1}
                    aria-label="Previous page"
                >
                    <ChevronLeft size={18} className={currentPage <= 1 ? "text-[var(--text-muted)]" : ""} />
                </button>

                <form onSubmit={handlePageSubmit} className="flex items-center gap-1.5">
                    <input
                        type="text"
                        value={pageInput}
                        onChange={(e) => setPageInput(e.target.value)}
                        onBlur={() => setPageInput(String(currentPage))}
                        className="w-12 text-center text-sm bg-[var(--bg-surface)] rounded-lg px-2 py-1 border border-[var(--border-subtle)] outline-none focus:border-[var(--accent-amber)]"
                    />
                    <span className="text-xs text-[var(--text-muted)]">
                        of {totalPages}
                    </span>
                </form>

                <button
                    onClick={nextPage}
                    className="interactive p-1.5 rounded-lg hover:bg-[var(--bg-surface)]"
                    disabled={currentPage >= totalPages}
                    aria-label="Next page"
                >
                    <ChevronRight size={18} className={currentPage >= totalPages ? "text-[var(--text-muted)]" : ""} />
                </button>

                {/* Divider */}
                <div className="w-px h-5 bg-[var(--border-subtle)] mx-1 hidden sm:block" />

                {/* Zoom */}
                <div className="hidden sm:flex items-center gap-1">
                    <button
                        onClick={zoomOut}
                        className="interactive p-1.5 rounded-lg hover:bg-[var(--bg-surface)]"
                        disabled={zoom <= 25}
                        aria-label="Zoom out"
                    >
                        <ZoomOut size={16} />
                    </button>
                    <button
                        onClick={() => setZoom(100)}
                        className="interactive text-xs px-2 py-1 rounded-lg hover:bg-[var(--bg-surface)] min-w-[3rem] text-center"
                    >
                        {zoom}%
                    </button>
                    <button
                        onClick={zoomIn}
                        className="interactive p-1.5 rounded-lg hover:bg-[var(--bg-surface)]"
                        disabled={zoom >= 400}
                        aria-label="Zoom in"
                    >
                        <ZoomIn size={16} />
                    </button>
                </div>

                {/* Divider */}
                <div className="w-px h-5 bg-[var(--border-subtle)] mx-1 hidden sm:block" />

                {/* Mode Toggle */}
                <div className="hidden sm:flex items-center bg-[var(--bg-surface)] rounded-lg p-0.5">
                    <button
                        onClick={() => setViewMode("single")}
                        className={`interactive p-1.5 rounded-md text-xs flex items-center gap-1 ${viewMode === "single"
                                ? "bg-[var(--bg-toolbar)] text-white"
                                : "text-[var(--text-muted)]"
                            }`}
                    >
                        <FileText size={14} />
                        <span className="hidden lg:inline">Single</span>
                    </button>
                    <button
                        onClick={handleModeToggle}
                        className={`interactive p-1.5 rounded-md text-xs flex items-center gap-1 ${viewMode === "book"
                                ? "bg-[var(--bg-toolbar)] text-white"
                                : "text-[var(--text-muted)]"
                            }`}
                    >
                        <BookOpen size={14} />
                        <span className="hidden lg:inline">Book</span>
                    </button>
                </div>
            </div>

            {/* Right: Color + Download */}
            <div className="flex items-center gap-1">
                <button
                    onClick={() => setColorPickerOpen(true)}
                    className="interactive p-2 rounded-lg hover:bg-[var(--bg-surface)]"
                    title="Change color theme"
                >
                    <Palette size={18} className="text-[var(--text-secondary)]" />
                </button>
                <button
                    onClick={() => setDownloadModalOpen(true)}
                    className="interactive p-2 rounded-lg hover:bg-[var(--bg-surface)]"
                    title="Download PDF"
                >
                    <Download size={18} className="text-[var(--text-secondary)]" />
                </button>
            </div>
        </motion.header>
    );
}
