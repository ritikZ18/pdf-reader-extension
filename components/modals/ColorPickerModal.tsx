"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Palette, Sun, Moon, Sparkles } from "lucide-react";
import { useSessionStore, getCustomCssFilter } from "@/lib/store/session";
import { COLOR_PRESETS, ColorPreset } from "@/lib/presets";
import { useState, useMemo } from "react";
import Image from "next/image";

interface ColorPickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    thumbnail: string | null;
}

export default function ColorPickerModal({
    isOpen,
    onClose,
    thumbnail,
}: ColorPickerModalProps) {
    const {
        selectedPreset,
        setPreset,
        customTintColor,
        setCustomTintColor,
        customTintBrightness,
        setCustomTintBrightness,
        customTintIntensity,
        setCustomTintIntensity,
    } = useSessionStore();

    const [localSelected, setLocalSelected] = useState<ColorPreset>(selectedPreset);

    // Filter out the 'custom' preset from the main loop if needed, 
    // but the spec says "Add a seventh entry...".
    // I'll just map over COLOR_PRESETS.

    const handleConfirm = () => {
        if (localSelected.isCustom) {
            const finalFilter = getCustomCssFilter(
                customTintColor,
                customTintBrightness,
                customTintIntensity
            );
            setPreset({
                ...localSelected,
                cssFilter: finalFilter,
                hexTint: customTintColor,
            });
        } else {
            setPreset(localSelected);
        }
        onClose();
    };

    const customFilter = useMemo(() => {
        return getCustomCssFilter(
            customTintColor,
            customTintBrightness,
            customTintIntensity
        );
    }, [customTintColor, customTintBrightness, customTintIntensity]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                {/* Backdrop */}
                <div
                    className="absolute inset-0 bg-black/80 backdrop-blur-md"
                    onClick={onClose}
                />

                {/* Modal Content */}
                <motion.div
                    className="relative w-full max-w-4xl bg-[var(--bg-card)] rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                >
                    {/* Header */}
                    <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
                        <div>
                            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                                <Palette className="text-amber-500" />
                                Choose your reading comfort
                            </h2>
                            <p className="text-[var(--text-secondary)] text-sm mt-1">
                                Research shows these tints reduce eye strain by filtering harsh blue light.
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full hover:bg-white/10 text-white/60 transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Scrollable Body */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                        {/* Preset Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {COLOR_PRESETS.map((preset) => (
                                <button
                                    key={preset.id}
                                    onClick={() => setLocalSelected(preset)}
                                    className={`group relative flex flex-col items-center p-3 rounded-2xl border-2 transition-all duration-300 ${localSelected.id === preset.id
                                        ? "border-amber-500 bg-amber-500/5 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                                        : "border-white/5 hover:border-white/20 bg-white/5"
                                        }`}
                                >
                                    {/* Thumbnail Preview */}
                                    <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-black/40 mb-3 shadow-inner">
                                        {thumbnail ? (
                                            <div
                                                className="w-full h-full transition-transform duration-500 group-hover:scale-105"
                                                style={{
                                                    filter: preset.isCustom ? customFilter : preset.cssFilter
                                                }}
                                            >
                                                <Image
                                                    src={thumbnail}
                                                    alt={preset.name}
                                                    fill
                                                    className="object-cover"
                                                />
                                            </div>
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <Sparkles className="text-white/10" size={32} />
                                            </div>
                                        )}
                                        {localSelected.id === preset.id && (
                                            <div className="absolute top-2 right-2 bg-amber-500 text-white p-1 rounded-full shadow-lg border-2 border-white/20">
                                                <Check size={14} strokeWidth={3} />
                                            </div>
                                        )}
                                    </div>
                                    <span className={`text-sm font-semibold transition-colors ${localSelected.id === preset.id ? "text-amber-500" : "text-white/80"
                                        }`}>
                                        {preset.name}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {/* Expansion Panel for Custom Preset */}
                        <AnimatePresence>
                            {localSelected.isCustom && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.22, ease: "easeInOut" }}
                                    className="overflow-hidden"
                                >
                                    <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-6 space-y-6 shadow-xl">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Sparkles className="text-amber-500" size={18} />
                                            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Custom Tuning</h3>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                            {/* Tint Color */}
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <label className="text-xs font-medium text-[var(--text-secondary)] uppercase">Tint color</label>
                                                    <span className="text-xs font-mono text-amber-500/80 uppercase">{customTintColor}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="color"
                                                        value={customTintColor}
                                                        onChange={(e) => setCustomTintColor(e.target.value)}
                                                        className="w-full h-10 bg-transparent rounded-lg cursor-pointer border-none"
                                                        aria-label="Select custom tint color"
                                                    />
                                                </div>
                                            </div>

                                            {/* Brightness */}
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <label className="text-xs font-medium text-[var(--text-secondary)] uppercase">Brightness</label>
                                                    <span className="text-xs font-bold text-white">{customTintBrightness}%</span>
                                                </div>
                                                <div className="flex gap-2 text-[10px] text-[var(--text-muted)] font-medium">
                                                    <span>DIM</span>
                                                    <input
                                                        type="range"
                                                        min="80"
                                                        max="120"
                                                        step="1"
                                                        value={customTintBrightness}
                                                        onChange={(e) => setCustomTintBrightness(parseInt(e.target.value))}
                                                        className="flex-1 accent-amber-500/80 h-1 mt-1.5"
                                                        aria-label="Adjust brightness"
                                                    />
                                                    <span>BRIGHT</span>
                                                </div>
                                            </div>

                                            {/* Intensity */}
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <label className="text-xs font-medium text-[var(--text-secondary)] uppercase">Tint intensity</label>
                                                    <span className="text-xs font-bold text-white">{customTintIntensity}%</span>
                                                </div>
                                                <div className="flex gap-2 text-[10px] text-[var(--text-muted)] font-medium">
                                                    <span>NONE</span>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="100"
                                                        step="1"
                                                        value={customTintIntensity}
                                                        onChange={(e) => setCustomTintIntensity(parseInt(e.target.value))}
                                                        className="flex-1 accent-amber-500/80 h-1 mt-1.5"
                                                        aria-label="Adjust intensity"
                                                    />
                                                    <span>STRONG</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Footer */}
                    <div className="p-6 border-t border-white/10 bg-white/5 flex items-center justify-end gap-4">
                        <button
                            onClick={onClose}
                            className="px-6 py-2.5 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors text-sm font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirm}
                            className="px-8 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold transition-all shadow-lg active:scale-95 text-sm"
                        >
                            Continue with this theme
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
