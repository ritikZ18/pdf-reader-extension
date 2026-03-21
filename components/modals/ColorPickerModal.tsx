"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { COLOR_PRESETS, ColorPreset } from "@/lib/presets";
import { useSessionStore } from "@/lib/store/session";
import { useState } from "react";
import { Check, Sparkles } from "lucide-react";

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
    const { selectedPreset, setPreset } = useSessionStore();
    const [previewPreset, setPreviewPreset] = useState<ColorPreset>(selectedPreset);

    const handleConfirm = () => {
        setPreset(previewPreset);
        onClose();
    };

    const handleSkip = () => {
        setPreset(COLOR_PRESETS[0]);
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    {/* Backdrop */}
                    <motion.div
                        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleSkip}
                    />

                    {/* Modal */}
                    <motion.div
                        className="relative z-10 w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl"
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    >
                        {/* Header */}
                        <div className="text-center mb-8">
                            <div className="flex items-center justify-center gap-2 mb-2">
                                <Sparkles size={20} className="text-amber-500" />
                                <h2 className="text-2xl font-bold text-gray-900">
                                    Choose your reading comfort
                                </h2>
                            </div>
                            <p className="text-gray-500 text-sm max-w-md mx-auto">
                                Research shows these tints reduce eye strain by filtering harsh
                                blue light wavelengths.
                            </p>
                        </div>

                        {/* Preset Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
                            {COLOR_PRESETS.map((preset) => {
                                const isSelected = previewPreset.id === preset.id;
                                return (
                                    <motion.button
                                        key={preset.id}
                                        onClick={() => setPreviewPreset(preset)}
                                        className="relative flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-200 text-left"
                                        style={{
                                            borderColor: isSelected ? preset.hexTint : "#E5E7EB",
                                            backgroundColor: isSelected
                                                ? `${preset.hexTint}15`
                                                : "#FAFAFA",
                                            boxShadow: isSelected
                                                ? `0 0 0 1px ${preset.hexTint}, 0 4px 12px ${preset.hexTint}30`
                                                : "none",
                                        }}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        {/* Selected indicator */}
                                        {isSelected && (
                                            <motion.div
                                                className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                                                style={{ backgroundColor: preset.hexTint === "#FFFFFF" ? "#F59E0B" : preset.hexTint }}
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                transition={{ type: "spring", stiffness: 500 }}
                                            >
                                                <Check size={12} className="text-gray-900" />
                                            </motion.div>
                                        )}

                                        {/* Thumbnail with filter */}
                                        <div
                                            className="w-full aspect-[3/4] rounded-lg overflow-hidden bg-gray-200 border border-gray-200"
                                            style={{ filter: preset.cssFilter }}
                                        >
                                            {thumbnail ? (
                                                <Image
                                                    src={thumbnail}
                                                    alt={`Preview with ${preset.name}`}
                                                    width={200}
                                                    height={267}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div
                                                    className="w-full h-full"
                                                    style={{ backgroundColor: preset.hexTint }}
                                                />
                                            )}
                                        </div>

                                        {/* Label */}
                                        <div className="w-full">
                                            <p className="text-sm font-semibold text-gray-900">
                                                {preset.name}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-0.5 leading-snug">
                                                {preset.description}
                                            </p>
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col items-center gap-3">
                            <motion.button
                                onClick={handleConfirm}
                                className="w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-semibold text-white"
                                style={{ background: "var(--accent-gradient, linear-gradient(135deg, #F59E0B, #F97316))" }}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                Continue with this theme
                            </motion.button>
                            <button
                                onClick={handleSkip}
                                className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                Skip — use default
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
