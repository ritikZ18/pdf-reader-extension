import { create } from "zustand";
import { ColorPreset, COLOR_PRESETS } from "@/lib/presets";

export type ViewMode = "single" | "book";

interface PDFSession {
    // Upload
    rawBuffer: ArrayBuffer | null;
    fileName: string;
    totalPages: number;
    pageThumbnail: string | null; // data URL for page 1 thumbnail

    // Rendering
    currentPage: number;
    zoom: number;

    // Mode
    viewMode: ViewMode;
    hasUsedBookMode: boolean;

    // Theme
    selectedPreset: ColorPreset;

    // UI state
    isProcessing: boolean;
    processingProgress: number;
    isColorPickerOpen: boolean;
    isDownloadModalOpen: boolean;
    isLoading: boolean;

    // Actions
    setFile: (buffer: ArrayBuffer, name: string, pages: number) => void;
    setThumbnail: (thumbnail: string) => void;
    setCurrentPage: (page: number) => void;
    nextPage: () => void;
    prevPage: () => void;
    setZoom: (zoom: number) => void;
    zoomIn: () => void;
    zoomOut: () => void;
    setViewMode: (mode: ViewMode) => void;
    setPreset: (preset: ColorPreset) => void;
    setProcessing: (isProcessing: boolean, progress?: number) => void;
    setColorPickerOpen: (open: boolean) => void;
    setDownloadModalOpen: (open: boolean) => void;
    setLoading: (loading: boolean) => void;
    reset: () => void;
}

const initialState = {
    rawBuffer: null,
    fileName: "",
    totalPages: 0,
    pageThumbnail: null,
    currentPage: 1,
    zoom: 100,
    viewMode: "single" as ViewMode,
    hasUsedBookMode: false,
    selectedPreset: COLOR_PRESETS[0],
    isProcessing: false,
    processingProgress: 0,
    isColorPickerOpen: false,
    isDownloadModalOpen: false,
    isLoading: false,
};

export const useSessionStore = create<PDFSession>((set, get) => ({
    ...initialState,

    setFile: (buffer, name, pages) =>
        set({
            rawBuffer: buffer,
            fileName: name,
            totalPages: pages,
            currentPage: 1,
        }),

    setThumbnail: (thumbnail) => set({ pageThumbnail: thumbnail }),

    setCurrentPage: (page) => {
        const { totalPages } = get();
        if (page >= 1 && page <= totalPages) {
            set({ currentPage: page });
        }
    },

    nextPage: () => {
        const { currentPage, totalPages, viewMode } = get();
        const step = viewMode === "book" ? 2 : 1;
        const next = Math.min(currentPage + step, totalPages);
        set({ currentPage: next });
    },

    prevPage: () => {
        const { currentPage, viewMode } = get();
        const step = viewMode === "book" ? 2 : 1;
        const prev = Math.max(currentPage - step, 1);
        set({ currentPage: prev });
    },

    setZoom: (zoom) => set({ zoom: Math.max(25, Math.min(400, zoom)) }),

    zoomIn: () => {
        const { zoom } = get();
        set({ zoom: Math.min(zoom + 25, 400) });
    },

    zoomOut: () => {
        const { zoom } = get();
        set({ zoom: Math.max(zoom - 25, 25) });
    },

    setViewMode: (mode) => {
        const updates: Partial<PDFSession> = { viewMode: mode };
        if (mode === "book") {
            updates.hasUsedBookMode = true;
        }
        set(updates);
    },

    setPreset: (preset) => set({ selectedPreset: preset }),

    setProcessing: (isProcessing, progress = 0) =>
        set({ isProcessing, processingProgress: progress }),

    setColorPickerOpen: (open) => set({ isColorPickerOpen: open }),

    setDownloadModalOpen: (open) => set({ isDownloadModalOpen: open }),

    setLoading: (loading) => set({ isLoading: loading }),

    reset: () => set(initialState),
}));
