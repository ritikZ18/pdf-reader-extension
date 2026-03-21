"use client";

import { useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PageCanvas from "./PageCanvas";
import { useSessionStore } from "@/lib/store/session";

// Direction: 1 = forward (next), -1 = backward (prev)
const variants = {
    enter: (direction: number) => ({
        opacity: 0,
        scale: direction > 0 ? 1.06 : 0.94,
        // Slight x drift reinforces the depth push directionality
        x: direction > 0 ? 24 : -24,
    }),
    center: {
        opacity: 1,
        scale: 1,
        x: 0,
    },
    exit: (direction: number) => ({
        opacity: 0,
        scale: direction > 0 ? 0.94 : 1.06,
        x: direction > 0 ? -24 : 24,
    }),
};

// Snappy ease-out for enter, quick ease-in for exit
const enterTransition = {
    duration: 0.28,
    ease: [0.22, 1, 0.36, 1] as const, // expo out — fast settle
};

const exitTransition = {
    duration: 0.18,
    ease: [0.55, 0, 1, 0.45] as const, // expo in — quick leave
};

export default function SinglePageView() {
    const { currentPage, totalPages, zoom, nextPage, prevPage } =
        useSessionStore();

    // Track direction so variants know which way to push
    const directionRef = useRef<1 | -1>(1);

    const goNext = useCallback(() => {
        if (currentPage >= totalPages) return;
        directionRef.current = 1;
        nextPage();
    }, [currentPage, totalPages, nextPage]);

    const goPrev = useCallback(() => {
        if (currentPage <= 1) return;
        directionRef.current = -1;
        prevPage();
    }, [currentPage, prevPage]);

    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                goNext();
            } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                goPrev();
            }
        },
        [goNext, goPrev]
    );

    useEffect(() => {
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [handleKeyDown]);

    return (
        <div className="flex-1 flex items-center justify-center relative overflow-hidden py-8">
            {/* Previous Arrow */}
            {currentPage > 1 && (
                <button
                    onClick={goPrev}
                    className="interactive absolute left-4 z-10 p-3 rounded-full"
                    style={{ background: "var(--bg-surface)" }}
                    aria-label="Previous page"
                >
                    <ChevronLeft size={24} />
                </button>
            )}

            <AnimatePresence
                mode="popLayout"
                custom={directionRef.current}
            >
                <motion.div
                    key={currentPage}
                    custom={directionRef.current}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={enterTransition}
                    style={{ willChange: "transform, opacity" }}
                    className="flex items-center justify-center p-4"
                >
                    <PageCanvas pageNumber={currentPage} zoom={zoom} />
                </motion.div>
            </AnimatePresence>

            {/* Next Arrow */}
            {currentPage < totalPages && (
                <button
                    onClick={goNext}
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
