"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useSessionStore } from "@/lib/store/session";
import Toolbar from "@/components/viewer/Toolbar";
// Dynamic imports for UI components that use client-only libraries
const ColorPickerModal = dynamic(
    () => import("@/components/modals/ColorPickerModal"),
    { ssr: false }
);

const DownloadModal = dynamic(
    () => import("@/components/modals/DownloadModal"),
    { ssr: false }
);
import Sidebar from "@/components/viewer/Sidebar";
import { AnimatePresence, motion } from "framer-motion";
import { Minimize } from "lucide-react";

// Dynamic imports for code splitting
const SinglePageView = dynamic(
    () => import("@/components/viewer/SinglePageView"),
    {
        ssr: false,
        loading: () => (
            <div className="flex-1 flex items-center justify-center">
                <div className="w-[600px] h-[800px] skeleton rounded-lg" />
            </div>
        ),
    }
);

const BookModeView = dynamic(
    () => import("@/components/viewer/BookModeView"),
    {
        ssr: false,
        loading: () => (
            <div className="flex-1 flex items-center justify-center gap-4">
                <div className="w-[400px] h-[560px] skeleton rounded-lg" />
                <div className="w-[400px] h-[560px] skeleton rounded-lg" />
            </div>
        ),
    }
);

export default function ViewerPage() {
    const router = useRouter();
    const {
        rawBuffer,
        viewMode,
        isColorPickerOpen,
        setColorPickerOpen,
        pageThumbnail,
    } = useSessionStore();

    // Redirect to upload if no PDF
    useEffect(() => {
        if (!rawBuffer) {
            router.replace("/");
        }
    }, [rawBuffer, router]);

    if (!rawBuffer) {
        return (
            <div className="flex-1 flex items-center justify-center min-h-screen">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 skeleton rounded-2xl" />
                    <div className="w-32 h-4 skeleton" />
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen overflow-hidden">
            <AnimatePresence>
                <motion.div
                    initial={{ opacity: 0, x: -300 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -300 }}
                    transition={{ type: "spring", damping: 30, stiffness: 200 }}
                    className="fixed inset-y-0 left-0 z-50"
                >
                    <Sidebar />
                </motion.div>
            </AnimatePresence>

            <AnimatePresence>
                <motion.div
                    initial={{ opacity: 0, y: -100 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -100 }}
                    transition={{ duration: 0.3 }}
                    className="fixed top-0 inset-x-0 z-40"
                >
                    <Toolbar />
                </motion.div>
            </AnimatePresence>

            <main
                className="flex-1 flex flex-col pt-[60px] grow transition-all duration-700"
                style={{ background: "var(--bg-primary)" }}
            >
                {viewMode === "single" ? <SinglePageView /> : <BookModeView />}
            </main>

            {/* Modals */}
            <ColorPickerModal
                isOpen={isColorPickerOpen}
                onClose={() => setColorPickerOpen(false)}
                thumbnail={pageThumbnail}
            />
            <DownloadModal />
        </div>
    );
}
