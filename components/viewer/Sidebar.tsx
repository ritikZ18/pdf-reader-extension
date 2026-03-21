"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Search } from "lucide-react";
import { useSessionStore } from "@/lib/store/session";
import { useEffect, useState } from "react";
import PageCanvas from "./PageCanvas";

export default function Sidebar() {
    const {
        isSidebarOpen,
        setSidebarOpen,
        totalPages,
        currentPage,
        setCurrentPage,
        viewMode,
        selectedPreset,
    } = useSessionStore();

    const [searchQuery, setSearchQuery] = useState("");

    // Generate page ranges or spreads based on mode
    const items = [];
    if (viewMode === "single") {
        for (let i = 1; i <= totalPages; i++) {
            items.push({ label: `Page ${i}`, page: i });
        }
    } else {
        for (let i = 1; i <= totalPages; i += 2) {
            const end = Math.min(i + 1, totalPages);
            items.push({
                label: i === end ? `Page ${i}` : `Pages ${i}-${end}`,
                page: i,
            });
        }
    }

    const filteredItems = items.filter((item) =>
        item.label.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <AnimatePresence>
            {isSidebarOpen && (
                <>
                    {/* Backdrop for mobile */}
                    <motion.div
                        className="fixed inset-0 bg-black/40 z-40 lg:hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSidebarOpen(false)}
                    />

                    {/* Sidebar */}
                    <motion.div
                        className="fixed left-0 top-0 bottom-0 w-72 bg-[var(--bg-toolbar)] border-r border-white/10 z-50 flex flex-col shadow-2xl"
                        initial={{ x: -288 }}
                        animate={{ x: 0 }}
                        exit={{ x: -288 }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-white/10 flex items-center justify-between">
                            <h2 className="font-semibold text-white">Pages</h2>
                            <button
                                onClick={() => setSidebarOpen(false)}
                                className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Search */}
                        <div className="p-4 border-b border-white/10">
                            <div className="relative">
                                <Search
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                                />
                                <input
                                    type="text"
                                    placeholder="Search pages..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                                />
                            </div>
                        </div>

                        {/* Thumbnails List */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                            {filteredItems.map((item) => {
                                const isActive =
                                    viewMode === "single"
                                        ? currentPage === item.page
                                        : currentPage === item.page ||
                                        currentPage === item.page + 1;

                                return (
                                    <button
                                        key={item.page}
                                        onClick={() => {
                                            setCurrentPage(item.page);
                                            // Auto-close on small screens
                                            if (window.innerWidth < 1024) {
                                                setSidebarOpen(false);
                                            }
                                        }}
                                        className={`w-full group text-left space-y-2 transition-all duration-200 ${isActive ? "" : "opacity-70 hover:opacity-100"
                                            }`}
                                    >
                                        <div
                                            className={`relative rounded-lg overflow-hidden border-2 transition-all ${isActive
                                                    ? "border-amber-500 ring-4 ring-amber-500/10 shadow-lg scale-[1.02]"
                                                    : "border-transparent group-hover:border-white/20"
                                                }`}
                                        >
                                            {/* We use PageCanvas but with very small zoom to act as thumbnail */}
                                            <div className="pointer-events-none origin-top transition-transform group-hover:scale-[1.05]">
                                                <PageCanvas
                                                    pageNumber={item.page}
                                                    zoom={20}
                                                    showPageNumber={false}
                                                    className="w-full h-auto aspect-[3/4] object-cover"
                                                />
                                            </div>
                                            {isActive && (
                                                <div className="absolute inset-0 bg-amber-500/5 flex items-center justify-center">
                                                    <div className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full absolute top-2 right-2 shadow-sm">
                                                        ACTIVE
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between px-1">
                                            <span
                                                className={`text-[11px] font-medium tracking-wider ${isActive
                                                        ? "text-amber-500"
                                                        : "text-white/60"
                                                    }`}
                                            >
                                                {item.label.toUpperCase()}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
