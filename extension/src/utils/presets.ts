export interface ColorPreset {
  id: string;
  name: string;
  cssFilter: string;
  hexTint: string;
  description: string;
  tintOpacity: number;
  isCustom?: boolean;
}

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: "default",
    name: "Default",
    cssFilter: "none",
    hexTint: "#FFFFFF",
    description: "Original PDF colors.",
    tintOpacity: 0
  },
  {
    id: "warm-paper",
    name: "Warm Paper",
    cssFilter: "sepia(30%) brightness(105%)",
    hexTint: "#FFF8E7",
    description: "Aged paper warmth for long reading sessions.",
    tintOpacity: 0.2
  },
  {
    id: "night-amber",
    name: "Night Amber",
    cssFilter: "sepia(60%) brightness(90%)",
    hexTint: "#FFE4B5",
    description: "Deeper amber tone for low-light reading.",
    tintOpacity: 0.35
  },
  {
    id: "sage",
    name: "Sage",
    cssFilter: "hue-rotate(60deg) brightness(105%) saturate(40%)",
    hexTint: "#F0F4E8",
    description: "Soft green tint for reduced glare.",
    tintOpacity: 0.2
  },
  {
    id: "dusk-blue",
    name: "Dusk Blue",
    cssFilter: "hue-rotate(200deg) brightness(110%) saturate(30%)",
    hexTint: "#EAF0FF",
    description: "Cool blue-grey for daylight reading.",
    tintOpacity: 0.2
  },
  {
    id: "blush",
    name: "Blush",
    cssFilter: "sepia(20%) hue-rotate(320deg) brightness(108%)",
    hexTint: "#FFF0F0",
    description: "Soft blush tint for gentle contrast.",
    tintOpacity: 0.15
  },
  {
    id: "dark-mode",
    name: "Dark Mode",
    cssFilter: "invert(1) hue-rotate(180deg) saturate(65%) brightness(92%) contrast(86%)",
    hexTint: "#1A1A1A",
    description: "Softer dark mode with less aggressive image contrast.",
    tintOpacity: 0.8
  }
];

export const getPresetById = (id: string): ColorPreset => COLOR_PRESETS.find((preset) => preset.id === id) || COLOR_PRESETS[0];
