import { X } from "lucide-react";
import { useSessionStore } from "@/store/session";
import { COLOR_PRESETS } from "@/utils/presets";

export default function ThemeDialog() {
  const { isColorPickerOpen, setColorPickerOpen, selectedPreset, setPreset, pageThumbnail } = useSessionStore();
  if (!isColorPickerOpen) return null;

  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-label="Choose reading theme">
      <button className="modal-backdrop" onClick={() => setColorPickerOpen(false)} aria-label="Close theme dialog" />
      <section className="theme-dialog">
        <div className="dialog-header">
          <div>
            <p className="eyebrow">Reading comfort</p>
            <h2>Choose a tint</h2>
          </div>
          <button className="icon-button" onClick={() => setColorPickerOpen(false)} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="theme-grid">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              className={`theme-card ${selectedPreset.id === preset.id ? "active" : ""}`}
              onClick={() => {
                setPreset(preset);
                setColorPickerOpen(false);
              }}
            >
              <div className="theme-preview" style={{ filter: preset.cssFilter }}>
                {pageThumbnail ? <img src={pageThumbnail} alt="" /> : <span>{preset.name.slice(0, 1)}</span>}
              </div>
              <strong>{preset.name}</strong>
              <small>{preset.description}</small>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
