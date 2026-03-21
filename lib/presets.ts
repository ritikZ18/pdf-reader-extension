export interface ColorPreset {
    id: string;
    name: string;
    cssFilter: string;
    hexTint: string;
    description: string;
    tintOpacity: number; // for color baking (0.0 - 1.0)
    isCustom?: boolean;
}

export const COLOR_PRESETS: ColorPreset[] = [
    {
        id: "default",
        name: "Default",
        cssFilter: "none",
        hexTint: "#FFFFFF",
        description: "No tint — original PDF colors",
        tintOpacity: 0,
    },
    {
        id: "warm-paper",
        name: "Warm Paper",
        cssFilter: "sepia(30%) brightness(105%)",
        hexTint: "#FFF8E7",
        description: "Mimics aged paper, reduces blue light",
        tintOpacity: 0.2,
    },
    {
        id: "night-amber",
        name: "Night Amber",
        cssFilter: "sepia(60%) brightness(90%)",
        hexTint: "#FFE4B5",
        description: "Deep warm tone for low-light reading",
        tintOpacity: 0.35,
    },
    {
        id: "sage",
        name: "Sage",
        cssFilter: "hue-rotate(60deg) brightness(105%) saturate(40%)",
        hexTint: "#F0F4E8",
        description: "Soft green — reduces eye fatigue in long sessions",
        tintOpacity: 0.2,
    },
    {
        id: "dusk-blue",
        name: "Dusk Blue",
        cssFilter: "hue-rotate(200deg) brightness(110%) saturate(30%)",
        hexTint: "#EAF0FF",
        description: "Cool blue-grey, great for daylight reading",
        tintOpacity: 0.2,
    },
    {
        id: "blush",
        name: "Blush",
        cssFilter: "sepia(20%) hue-rotate(320deg) brightness(108%)",
        hexTint: "#FFF0F0",
        description: "Classic reading experience",
        tintOpacity: 0.15,
    },
    {
        id: "dark-mode",
        name: "Dark Mode",
        cssFilter: "invert(95%) hue-rotate(180deg) brightness(95%) contrast(90%)",
        hexTint: "#1A1A1A",
        description: "Inverted colors for night reading",
        tintOpacity: 0.8,
    },
    {
        id: "custom",
        name: "Custom",
        description: "Pick your own tint color and tune the intensity",
        cssFilter: "",
        hexTint: "#FFFFFF",
        tintOpacity: 0.3,
        isCustom: true,
    },
];

export const getPresetById = (id: string): ColorPreset => {
    return COLOR_PRESETS.find((p) => p.id === id) || COLOR_PRESETS[0];
};
