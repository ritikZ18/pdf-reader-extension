import { useEffect, useState } from "react";
import { AlertCircle, BookOpen, Download, FileText, Loader2, Palette, X } from "lucide-react";
import { useSessionStore } from "@/store/session";
import { applyBookLayout, applyBoth, applyColorTint } from "@/utils/pdf-processing";
import { ColorPreset } from "@/utils/presets";

type DownloadLayout = "single" | "book";

function createDownloadPreset(base: ColorPreset, tintColor: string, tintOpacity: number): ColorPreset {
  return {
    ...base,
    id: `${base.id}-download-custom`,
    name: `${base.name} export tint`,
    hexTint: tintColor,
    tintOpacity
  };
}

export default function DownloadDialog() {
  const {
    isDownloadModalOpen,
    setDownloadModalOpen,
    rawBuffer,
    fileName,
    selectedPreset,
    pageThumbnail,
    viewMode,
    isProcessing,
    processingProgress,
    setProcessing
  } = useSessionStore();
  const [layout, setLayout] = useState<DownloadLayout>(viewMode === "book" ? "book" : "single");
  const [includeTint, setIncludeTint] = useState(selectedPreset.tintOpacity > 0);
  const [tintColor, setTintColor] = useState(selectedPreset.hexTint);
  const [tintOpacity, setTintOpacity] = useState(Math.round(selectedPreset.tintOpacity * 100));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isDownloadModalOpen) return;
    setLayout(viewMode === "book" ? "book" : "single");
    setIncludeTint(selectedPreset.tintOpacity > 0);
    setTintColor(selectedPreset.hexTint);
    setTintOpacity(Math.round(selectedPreset.tintOpacity * 100));
  }, [isDownloadModalOpen, selectedPreset, viewMode]);

  if (!isDownloadModalOpen) return null;

  const close = () => {
    if (!isProcessing) {
      setError(null);
      setDownloadModalOpen(false);
    }
  };

  const downloadPreset = createDownloadPreset(selectedPreset, tintColor, tintOpacity / 100);
  const willBakeTint = includeTint && tintOpacity > 0;
  const downloadLabel = `${layout === "book" ? "Book spread" : "Single page"}${willBakeTint ? " + custom tint" : " + original colors"}`;
  const tintLabel = willBakeTint ? `${tintColor.toUpperCase()} at ${tintOpacity}% opacity` : "No tint";

  const download = async () => {
    if (!rawBuffer) return;
    setError(null);
    setProcessing(true, 0);
    try {
      const progress = (value: number) => setProcessing(true, value);
      let result: ArrayBuffer;

      if (layout === "single" && willBakeTint) {
        result = await applyColorTint(rawBuffer, downloadPreset, progress);
      } else if (layout === "book" && willBakeTint) {
        result = await applyBoth(rawBuffer, downloadPreset, progress);
      } else if (layout === "book") {
        result = await applyBookLayout(rawBuffer, progress);
      } else {
        result = rawBuffer.slice(0);
        progress(100);
      }

      const blob = new Blob([result], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const baseName = fileName.replace(/\.pdf$/i, "") || "zero-pdf";
      const formatSuffix = layout === "book" ? "book" : "single";
      const tintSuffix = willBakeTint ? `tint-${selectedPreset.id}` : "original";
      link.href = url;
      link.download = `${baseName}-${formatSuffix}-${tintSuffix}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      close();
    } catch (err: any) {
      setError(err?.message || "PDF processing failed.");
    } finally {
      setProcessing(false, 0);
    }
  };

  const renderPreviewPage = (label: string) => (
    <div className="download-preview-page">
      {pageThumbnail ? <img src={pageThumbnail} alt="First page preview" /> : <FileText size={32} />}
      {willBakeTint && <span className="download-preview-tint" style={{ background: tintColor, opacity: tintOpacity / 100 }} />}
      <small>{label}</small>
    </div>
  );

  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-label="Download PDF">
      <button className="modal-backdrop" onClick={close} aria-label="Close download dialog" />
      <section className="download-dialog download-dialog-wide">
        <div className="dialog-header">
          <div>
            <p className="eyebrow">Export</p>
            <h2>Download preview</h2>
          </div>
          <button className="icon-button" onClick={close} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {error && (
          <div className="error-callout">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <div className="download-preview-card">
          <div className={`download-preview-sheet ${layout === "book" ? "book" : "single"}`}>
            {renderPreviewPage("Page 1")}
            {layout === "book" && renderPreviewPage("Page 2")}
          </div>
          <div className="download-preview-meta">
            <strong>{downloadLabel}</strong>
            <span>
              <b className="download-tint-chip" style={{ background: willBakeTint ? tintColor : "transparent" }} />
              {tintLabel}
            </span>
            <span>{layout === "book" ? "Export creates two-page spread sheets." : "Export keeps the original one-page PDF layout."}</span>
          </div>
        </div>

        <div className="download-settings-grid">
          <div className="download-setting-group">
            <p className="setting-label">Format</p>
            <div className="download-segmented">
              <button className={layout === "single" ? "active" : ""} onClick={() => setLayout("single")}>
                <FileText size={16} /> Single page
              </button>
              <button className={layout === "book" ? "active" : ""} onClick={() => setLayout("book")}>
                <BookOpen size={16} /> Book spread
              </button>
            </div>
          </div>

          <div className="download-setting-group">
            <p className="setting-label">Tint to bake</p>
            <label className="download-toggle-row">
              <input type="checkbox" checked={includeTint} onChange={(event) => setIncludeTint(event.target.checked)} />
              <span><Palette size={16} /> Include tint in downloaded PDF</span>
            </label>
            <div className={!includeTint ? "download-tint-controls disabled" : "download-tint-controls"}>
              <label>
                <span>Color</span>
                <input type="color" value={tintColor} onChange={(event) => setTintColor(event.target.value)} disabled={!includeTint} />
              </label>
              <label>
                <span>Opacity <strong>{tintOpacity}%</strong></span>
                <input type="range" min="0" max="90" value={tintOpacity} onChange={(event) => setTintOpacity(Number(event.target.value))} disabled={!includeTint} />
              </label>
            </div>
            <small className="download-note">This preview shows the tint overlay that will be baked into the PDF. Reader-only accessibility sliders stay visual and are not embedded.</small>
          </div>
        </div>

        {isProcessing && <div className="progress"><span style={{ width: `${processingProgress}%` }} /></div>}
        <button className="primary-button full" onClick={download} disabled={isProcessing}>
          {isProcessing ? <Loader2 className="spin" size={17} /> : <Download size={17} />}
          {isProcessing ? `Processing ${processingProgress}%` : `Download ${layout === "book" ? "Book" : "Single"} PDF`}
        </button>
      </section>
    </div>
  );
}
