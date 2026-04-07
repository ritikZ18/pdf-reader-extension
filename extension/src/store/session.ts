import { create } from "zustand";
import { ColorPreset, COLOR_PRESETS } from "@/utils/presets";

export type ViewMode = "single" | "book";

export interface AccessibilitySettings {
  brightness: number;
  contrast: number;
  saturation: number;
  hueRotate: number;
}

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  hueRotate: 0
};

function settingsKey(presetId: string) {
  return `zero_pdf_a11y_${presetId}`;
}

function loadAccessibilitySettings(presetId: string): AccessibilitySettings {
  if (typeof window === "undefined") return DEFAULT_ACCESSIBILITY_SETTINGS;

  try {
    const raw = window.localStorage.getItem(settingsKey(presetId));
    if (!raw) return DEFAULT_ACCESSIBILITY_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
    return {
      brightness: parsed.brightness ?? DEFAULT_ACCESSIBILITY_SETTINGS.brightness,
      contrast: parsed.contrast ?? DEFAULT_ACCESSIBILITY_SETTINGS.contrast,
      saturation: parsed.saturation ?? DEFAULT_ACCESSIBILITY_SETTINGS.saturation,
      hueRotate: parsed.hueRotate ?? DEFAULT_ACCESSIBILITY_SETTINGS.hueRotate
    };
  } catch {
    return DEFAULT_ACCESSIBILITY_SETTINGS;
  }
}

function saveAccessibilitySettings(presetId: string, settings: AccessibilitySettings) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(settingsKey(presetId), JSON.stringify(settings));
}

interface PDFSession {
  rawBuffer: ArrayBuffer | null;
  fileName: string;
  totalPages: number;
  pageThumbnail: string | null;
  currentPage: number;
  zoom: number;
  viewMode: ViewMode;
  hasUsedBookMode: boolean;
  selectedPreset: ColorPreset;
  accessibilitySettings: AccessibilitySettings;
  isProcessing: boolean;
  processingProgress: number;
  isColorPickerOpen: boolean;
  isDownloadModalOpen: boolean;
  isSidebarOpen: boolean;
  isLoading: boolean;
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
  setAccessibilitySettings: (settings: AccessibilitySettings) => void;
  resetAccessibilitySettings: () => void;
  setProcessing: (isProcessing: boolean, progress?: number) => void;
  setColorPickerOpen: (open: boolean) => void;
  setDownloadModalOpen: (open: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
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
  accessibilitySettings: loadAccessibilitySettings(COLOR_PRESETS[0].id),
  isProcessing: false,
  processingProgress: 0,
  isColorPickerOpen: false,
  isDownloadModalOpen: false,
  isSidebarOpen: false,
  isLoading: false
};

export function buildAccessibilityFilter(settings: AccessibilitySettings): string {
  const filters: string[] = [];
  if (settings.brightness !== 100) filters.push(`brightness(${settings.brightness}%)`);
  if (settings.contrast !== 100) filters.push(`contrast(${settings.contrast}%)`);
  if (settings.saturation !== 100) filters.push(`saturate(${settings.saturation}%)`);
  if (settings.hueRotate !== 0) filters.push(`hue-rotate(${settings.hueRotate}deg)`);
  return filters.join(" ");
}

export const useSessionStore = create<PDFSession>((set, get) => ({
  ...initialState,
  setFile: (buffer, name, pages) => set({ rawBuffer: buffer, fileName: name, totalPages: pages, currentPage: 1 }),
  setThumbnail: (thumbnail) => set({ pageThumbnail: thumbnail }),
  setCurrentPage: (page) => {
    const { totalPages } = get();
    if (page >= 1 && page <= totalPages) set({ currentPage: page });
  },
  nextPage: () => {
    const { currentPage, totalPages, viewMode } = get();
    const step = viewMode === "book" ? 2 : 1;
    set({ currentPage: Math.min(currentPage + step, totalPages) });
  },
  prevPage: () => {
    const { currentPage, viewMode } = get();
    const step = viewMode === "book" ? 2 : 1;
    set({ currentPage: Math.max(currentPage - step, 1) });
  },
  setZoom: (zoom) => set({ zoom: Math.max(25, Math.min(400, zoom)) }),
  zoomIn: () => set({ zoom: Math.min(get().zoom + 25, 400) }),
  zoomOut: () => set({ zoom: Math.max(get().zoom - 25, 25) }),
  setViewMode: (mode) => set({ viewMode: mode, hasUsedBookMode: mode === "book" ? true : get().hasUsedBookMode }),
  setPreset: (preset) => set({ selectedPreset: preset, accessibilitySettings: loadAccessibilitySettings(preset.id) }),
  setAccessibilitySettings: (settings) => {
    const { selectedPreset } = get();
    saveAccessibilitySettings(selectedPreset.id, settings);
    set({ accessibilitySettings: settings });
  },
  resetAccessibilitySettings: () => {
    const { selectedPreset } = get();
    saveAccessibilitySettings(selectedPreset.id, DEFAULT_ACCESSIBILITY_SETTINGS);
    set({ accessibilitySettings: DEFAULT_ACCESSIBILITY_SETTINGS });
  },
  setProcessing: (isProcessing, progress = 0) => set({ isProcessing, processingProgress: progress }),
  setColorPickerOpen: (open) => set({ isColorPickerOpen: open }),
  setDownloadModalOpen: (open) => set({ isDownloadModalOpen: open }),
  setSidebarOpen: (open) => set({ isSidebarOpen: open }),
  setLoading: (loading) => set({ isLoading: loading }),
  reset: () => set({ ...initialState, accessibilitySettings: loadAccessibilitySettings(COLOR_PRESETS[0].id) })
}));
