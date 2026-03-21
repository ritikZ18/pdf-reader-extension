"use client";

import { motion } from "framer-motion";
import { useSessionStore } from "@/lib/store/session";
import { Moon } from "lucide-react";

export default function DarkModePanel() {
    const {
        pdfDarkMode,
        darkBrightness,
        setDarkBrightness,
        darkContrast,
        setDarkContrast,
        darkSepia,
        setDarkSepia,
    } = useSessionStore();

    if (!pdfDarkMode) return null;

    return (
        <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="bg-[var(--bg-card)] border-b border-[var(--border-subtle)] overflow-hidden shadow-lg z-40"
        >
            <div className="max-w-7xl mx-auto px-4 py-4">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-12">
                    {/* Header/Indicator */}
                    <div className="flex items-center gap-3 shrink-0">
                        <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                            <Moon size={20} />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-white">Dark Mode Tuning</h3>
                            <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider font-medium">Adaptive Shader</p>
                        </div>
                    </div>

                    {/* Sliders Grid */}
                    <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Brightness */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-tight">Brightness</label>
                                <span className="text-[11px] font-mono text-amber-500">{darkBrightness}%</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-[9px] text-[var(--text-muted)] font-bold">DARKER</span>
                                <input
                                    type="range"
                                    min="75"
                                    max="115"
                                    step="1"
                                    value={darkBrightness}
                                    onChange={(e) => setDarkBrightness(parseInt(e.target.value))}
                                    className="flex-1 accent-amber-500 h-1 cursor-pointer"
                                    aria-label="Adjust dark mode brightness"
                                />
                                <span className="text-[9px] text-[var(--text-muted)] font-bold">LIGHTER</span>
                            </div>
                        </div>

                        {/* Contrast */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-tight">Contrast</label>
                                <span className="text-[11px] font-mono text-amber-500">{darkContrast}%</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-[9px] text-[var(--text-muted)] font-bold">SOFT</span>
                                <input
                                    type="range"
                                    min="80"
                                    max="120"
                                    step="1"
                                    value={darkContrast}
                                    onChange={(e) => setDarkContrast(parseInt(e.target.value))}
                                    className="flex-1 accent-amber-500 h-1 cursor-pointer"
                                    aria-label="Adjust dark mode contrast"
                                />
                                <span className="text-[9px] text-[var(--text-muted)] font-bold">SHARP</span>
                            </div>
                        </div>

                        {/* Warmth (Sepia) */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-tight font-sans">Warmth</label>
                                <span className="text-[11px] font-mono text-amber-500">{darkSepia}%</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-[9px] text-[var(--text-muted)] font-bold">COOL</span>
                                <input
                                    type="range"
                                    min="0"
                                    max="50"
                                    step="1"
                                    value={darkSepia}
                                    onChange={(e) => setDarkSepia(parseInt(e.target.value))}
                                    className="flex-1 accent-amber-500 h-1 cursor-pointer"
                                    aria-label="Adjust dark mode warmth"
                                />
                                <span className="text-[9px] text-[var(--text-muted)] font-bold">WARM</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
