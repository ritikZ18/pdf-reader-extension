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
    isSidebarOpen: boolean;
    isLoading: boolean;

    // Custom Tint Settings
    customTintColor: string;
    customTintBrightness: number;
    customTintIntensity: number;

    // Dark Mode Settings
    pdfDarkMode: boolean;
    darkBrightness: number;
    darkContrast: number;
    darkSepia: number;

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
    setSidebarOpen: (open: boolean) => void;
    setLoading: (loading: boolean) => void;

    // Custom Tint Setters
    setCustomTintColor: (hex: string) => void;
    setCustomTintBrightness: (value: number) => void;
    setCustomTintIntensity: (value: number) => void;

    // Dark Mode Setters
    setPdfDarkMode: (enabled: boolean) => void;
    setDarkBrightness: (value: number) => void;
    setDarkContrast: (value: number) => void;
    setDarkSepia: (value: number) => void;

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
    isSidebarOpen: false,
    isLoading: false,

    // Custom Tint Defaults
    customTintColor: "#FFF3DC",
    customTintBrightness: 105,
    customTintIntensity: 30,

    // Dark Mode Defaults
    pdfDarkMode: false,
    darkBrightness: 90,
    darkContrast: 105,
    darkSepia: 10,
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

    setSidebarOpen: (open) => set({ isSidebarOpen: open }),

    setLoading: (loading) => set({ isLoading: loading }),

    // Custom Tint Actions
    setCustomTintColor: (hex) => set({ customTintColor: hex }),
    setCustomTintBrightness: (value) => set({ customTintBrightness: value }),
    setCustomTintIntensity: (value) => set({ customTintIntensity: value }),

    // Dark Mode Actions
    setPdfDarkMode: (enabled) => set({ pdfDarkMode: enabled }),
    setDarkBrightness: (value) => set({ darkBrightness: value }),
    setDarkContrast: (value) => set({ darkContrast: value }),
    setDarkSepia: (value) => set({ darkSepia: value }),

    reset: () => set(initialState),
}));

/**
 * Pure functions for generating filters
 */

export function getCustomCssFilter(
    color: string,
    brightness: number,
    intensity: number
): string {
    // Basic hex to HSL hue heuristic for hue-rotate
    const r = parseInt(color.slice(1, 3), 16) / 255;
    const g = parseInt(color.slice(3, 5), 16) / 255;
    const b = parseInt(color.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0;
    if (max !== min) {
        const d = max - min;
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    const hueDegrees = Math.round(h * 360);

    // Map intensity 0-100 to saturate 0-80% and sepia roughly
    const sepiaVal = Math.round(intensity / 2.5); // max 40% sepia
    const saturateVal = Math.round(intensity * 0.8); // max 80% saturate

    return `sepia(${sepiaVal}%) hue-rotate(${hueDegrees}deg) saturate(${saturateVal}%) brightness(${brightness}%)`;
}

export function getDarkModeFilter(
    brightness: number,
    contrast: number,
    sepia: number
): string {
    return `invert(1) hue-rotate(180deg) brightness(${brightness}%) contrast(${contrast}%) sepia(${sepia}%)`;
}
