"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useSessionStore } from "@/lib/store/session";
import Toolbar from "@/components/viewer/Toolbar";
import ColorPickerModal from "@/components/modals/ColorPickerModal";
import DownloadModal from "@/components/modals/DownloadModal";
import Sidebar from "@/components/viewer/Sidebar";
import DarkModePanel from "@/components/viewer/DarkModePanel";
import { AnimatePresence } from "framer-motion";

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
        <div className="flex flex-col min-h-screen">
            {/* Sidebar */}
            <Sidebar />

            <Toolbar />

            <AnimatePresence>
                <DarkModePanel />
            </AnimatePresence>

            <main className="flex-1 flex flex-col" style={{ background: "var(--bg-primary)" }}>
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
