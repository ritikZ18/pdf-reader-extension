import { ChevronDown, ChevronUp, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { AccessibilitySettings, DEFAULT_ACCESSIBILITY_SETTINGS, useSessionStore } from "@/store/session";

const QUICK_PRESETS: Array<{ label: string; settings: AccessibilitySettings }> = [
  { label: "Default", settings: DEFAULT_ACCESSIBILITY_SETTINGS },
  { label: "Brighter", settings: { brightness: 120, contrast: 105, saturation: 100, hueRotate: 0 } },
  { label: "Darker", settings: { brightness: 85, contrast: 115, saturation: 100, hueRotate: 0 } },
  { label: "High Contrast", settings: { brightness: 100, contrast: 145, saturation: 100, hueRotate: 0 } }
];

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix: string;
  onChange: (value: number) => void;
}

function SliderControl({ label, value, min, max, suffix, onChange }: SliderControlProps) {
  return (
    <label className="a11y-control">
      <span>
        <strong>{label}</strong>
        <b>{value}{suffix}</b>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

export default function AccessibilityPanel() {
  const { rawBuffer, selectedPreset, accessibilitySettings, setAccessibilitySettings, resetAccessibilitySettings } = useSessionStore();
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!rawBuffer) return null;

  const updateSetting = (key: keyof AccessibilitySettings, value: number) => {
    setAccessibilitySettings({ ...accessibilitySettings, [key]: value });
  };

  return (
    <>
      <button className="a11y-toggle" onClick={() => setIsOpen(true)} aria-label="Open accessibility options" title="Accessibility options">
        <SlidersHorizontal size={22} />
      </button>

      {isOpen && (
        <section className={`a11y-panel ${isCollapsed ? "collapsed" : ""}`} aria-label={`${selectedPreset.name} accessibility options`}>
          <header className="a11y-header">
            <div>
              <p className="eyebrow">Accessibility</p>
              <h3>{selectedPreset.name} Options</h3>
            </div>
            <div className="a11y-actions">
              <button onClick={() => setIsCollapsed(!isCollapsed)} aria-label={isCollapsed ? "Expand panel" : "Collapse panel"}>
                {isCollapsed ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              <button onClick={() => setIsOpen(false)} aria-label="Close accessibility options">
                <X size={18} />
              </button>
            </div>
          </header>

          {!isCollapsed && (
            <>
              <div className="a11y-controls">
                <SliderControl label="Brightness" value={accessibilitySettings.brightness} min={0} max={200} suffix="%" onChange={(value) => updateSetting("brightness", value)} />
                <SliderControl label="Contrast" value={accessibilitySettings.contrast} min={0} max={200} suffix="%" onChange={(value) => updateSetting("contrast", value)} />
                <SliderControl label="Saturation" value={accessibilitySettings.saturation} min={0} max={200} suffix="%" onChange={(value) => updateSetting("saturation", value)} />
                <SliderControl label="Hue Shift" value={accessibilitySettings.hueRotate} min={-180} max={180} suffix="deg" onChange={(value) => updateSetting("hueRotate", value)} />
              </div>

              <div className="a11y-presets" aria-label="Quick accessibility presets">
                {QUICK_PRESETS.map((preset) => (
                  <button key={preset.label} onClick={() => setAccessibilitySettings(preset.settings)}>{preset.label}</button>
                ))}
              </div>

              <footer className="a11y-footer">
                <button onClick={resetAccessibilitySettings}>Reset This Tint</button>
                <button className="primary" onClick={() => setIsOpen(false)}>Done</button>
              </footer>
            </>
          )}
        </section>
      )}
    </>
  );
}
