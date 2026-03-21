"use client";

import { useEffect, useCallback, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PageCanvas from "./PageCanvas";
import { useSessionStore } from "@/lib/store/session";

export default function BookModeView() {
    const { currentPage, totalPages, zoom, setCurrentPage } =
        useSessionStore();
    const [isFlipping, setIsFlipping] = useState(false);
    const [flipPhase, setFlipPhase] = useState<"idle" | "lifting" | "landing">("idle");
    const [flipDirection, setFlipDirection] = useState<"forward" | "backward">("forward");
    const [pendingPage, setPendingPage] = useState<number | null>(null);
    const flipTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Ensure current page is odd (left page of spread)
    const leftPage = currentPage % 2 === 1 ? currentPage : currentPage - 1;
    const rightPage = leftPage + 1;

    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            if (isFlipping) return;
            if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                handleNext();
            } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                handlePrev();
            }
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [isFlipping, currentPage]
    );

    useEffect(() => {
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [handleKeyDown]);

    useEffect(() => {
        return () => {
            if (flipTimeout.current) clearTimeout(flipTimeout.current);
        };
    }, []);

    const doFlip = (targetPage: number, direction: "forward" | "backward") => {
        if (isFlipping) return;
        setFlipDirection(direction);
        setIsFlipping(true);
        setPendingPage(targetPage);

        // Phase 1: lift the page (rotate halfway)
        setFlipPhase("lifting");

        flipTimeout.current = setTimeout(() => {
            // At the halfway point, swap to the new page
            setCurrentPage(targetPage);
            setFlipPhase("landing");

            flipTimeout.current = setTimeout(() => {
                // Phase 2 complete: settle
                setFlipPhase("idle");
                setIsFlipping(false);
                setPendingPage(null);
            }, 300);
        }, 300);
    };

    const handleNext = () => {
        if (leftPage + 2 > totalPages || isFlipping) return;
        doFlip(leftPage + 2, "forward");
    };

    const handlePrev = () => {
        if (leftPage - 2 < 1 || isFlipping) return;
        doFlip(leftPage - 2, "backward");
    };

    // Compute flip styles for the right page (forward) or left page (backward)
    const getFlipStyle = (side: "left" | "right") => {
        if (flipPhase === "idle") return {};

        if (flipDirection === "forward" && side === "right") {
            return {
                transform:
                    flipPhase === "lifting"
                        ? "rotateY(-90deg)"
                        : "rotateY(0deg)",
                transition: "transform 300ms ease-in-out",
                transformOrigin: "left center",
            };
        }

        if (flipDirection === "backward" && side === "left") {
            return {
                transform:
                    flipPhase === "lifting"
                        ? "rotateY(90deg)"
                        : "rotateY(0deg)",
                transition: "transform 300ms ease-in-out",
                transformOrigin: "right center",
            };
        }

        return {};
    };

    return (
        <div className="flex-1 flex items-center justify-center relative overflow-auto py-8">
            {/* Previous Arrow */}
            {leftPage > 1 && (
                <button
                    onClick={handlePrev}
                    className="interactive absolute left-4 z-10 p-3 rounded-full"
                    style={{ background: "var(--bg-surface)" }}
                    aria-label="Previous spread"
                    disabled={isFlipping}
                >
                    <ChevronLeft size={24} />
                </button>
            )}

            {/* Book Spread */}
            <div
                className="flex items-stretch gap-0 relative"
                style={{ perspective: "1200px" }}
            >
                {/* Spine shadow */}
                <div
                    className="absolute left-1/2 top-0 bottom-0 w-px z-10"
                    style={{
                        boxShadow: "0 0 20px 8px rgba(0,0,0,0.4)",
                    }}
                />

                {/* Left page */}
                <div style={{ ...getFlipStyle("left"), perspective: "1200px" }}>
                    <PageCanvas
                        pageNumber={leftPage}
                        zoom={zoom}
                        className="rounded-l-lg rounded-r-none"
                    />
                </div>

                {/* Right page */}
                {rightPage <= totalPages && (
                    <div style={{ ...getFlipStyle("right"), perspective: "1200px" }}>
                        <PageCanvas
                            pageNumber={rightPage}
                            zoom={zoom}
                            className="rounded-r-lg rounded-l-none"
                        />
                    </div>
                )}
            </div>

            {/* Next Arrow */}
            {leftPage + 2 <= totalPages && (
                <button
                    onClick={handleNext}
                    className="interactive absolute right-4 z-10 p-3 rounded-full"
                    style={{ background: "var(--bg-surface)" }}
                    aria-label="Next spread"
                    disabled={isFlipping}
                >
                    <ChevronRight size={24} />
                </button>
            )}
        </div>
    );
}
