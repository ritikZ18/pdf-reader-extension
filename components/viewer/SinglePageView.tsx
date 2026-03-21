"use client";

import { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PageCanvas from "./PageCanvas";
import { useSessionStore } from "@/lib/store/session";

export default function SinglePageView() {
    const { currentPage, totalPages, zoom, nextPage, prevPage } =
        useSessionStore();

    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                nextPage();
            } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                prevPage();
            }
        },
        [nextPage, prevPage]
    );

    useEffect(() => {
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [handleKeyDown]);

    return (
        <div className="flex-1 flex items-center justify-center relative overflow-auto py-8">
            {/* Previous Arrow */}
            {currentPage > 1 && (
                <button
                    onClick={prevPage}
                    className="interactive absolute left-4 z-10 p-3 rounded-full"
                    style={{ background: "var(--bg-surface)" }}
                    aria-label="Previous page"
                >
                    <ChevronLeft size={24} />
                </button>
            )}

            {/* Page with animation */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentPage}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="flex items-center justify-center"
                >
                    <PageCanvas pageNumber={currentPage} zoom={zoom} />
                </motion.div>
            </AnimatePresence>

            {/* Next Arrow */}
            {currentPage < totalPages && (
                <button
                    onClick={nextPage}
                    className="interactive absolute right-4 z-10 p-3 rounded-full"
                    style={{ background: "var(--bg-surface)" }}
                    aria-label="Next page"
                >
                    <ChevronRight size={24} />
                </button>
            )}
        </div>
    );
}
