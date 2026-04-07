import { useState } from "react";
import { AlertCircle, Download, Loader2, X } from "lucide-react";
import { useSessionStore } from "@/store/session";
import { applyBookLayout, applyBoth, applyColorTint } from "@/utils/pdf-processing";

type DownloadOption = "color" | "book" | "both";

export default function DownloadDialog() {
  const {
    isDownloadModalOpen,
    setDownloadModalOpen,
    rawBuffer,
    fileName,
    selectedPreset,
    hasUsedBookMode,
    isProcessing,
    processingProgress,
    setProcessing
  } = useSessionStore();
  const [selected, setSelected] = useState<DownloadOption>("color");
  const [error, setError] = useState<string | null>(null);

  if (!isDownloadModalOpen) return null;

  const close = () => {
    if (!isProcessing) {
      setError(null);
      setDownloadModalOpen(false);
    }
  };

  const download = async () => {
    if (!rawBuffer) return;
    setError(null);
    setProcessing(true, 0);
    try {
      const progress = (value: number) => setProcessing(true, value);
      const result = selected === "color"
        ? await applyColorTint(rawBuffer, selectedPreset, progress)
        : selected === "book"
          ? await applyBookLayout(rawBuffer, progress)
          : await applyBoth(rawBuffer, selectedPreset, progress);
      const blob = new Blob([result], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const baseName = fileName.replace(/\.pdf$/i, "") || "zero-pdf";
      link.href = url;
      link.download = `${baseName}-${selected}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      close();
    } catch (err: any) {
      setError(err?.message || "PDF processing failed.");
    } finally {
      setProcessing(false, 0);
    }
  };

  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-label="Download PDF">
      <button className="modal-backdrop" onClick={close} aria-label="Close download dialog" />
      <section className="download-dialog">
        <div className="dialog-header">
          <div>
            <p className="eyebrow">Export</p>
            <h2>Download options</h2>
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
        <div className="download-options">
          <label>
            <input type="radio" checked={selected === "color"} onChange={() => setSelected("color")} />
            <span><strong>Color tinted PDF</strong><small>Bake in the selected tint.</small></span>
          </label>
          <label className={!hasUsedBookMode ? "disabled" : ""}>
            <input type="radio" checked={selected === "book"} onChange={() => setSelected("book")} disabled={!hasUsedBookMode} />
            <span><strong>Book layout</strong><small>Two-page spreads. Open book mode first.</small></span>
          </label>
          <label className={!hasUsedBookMode ? "disabled" : ""}>
            <input type="radio" checked={selected === "both"} onChange={() => setSelected("both")} disabled={!hasUsedBookMode} />
            <span><strong>Tint and book layout</strong><small>Apply both transformations.</small></span>
          </label>
        </div>
        {isProcessing && <div className="progress"><span style={{ width: `${processingProgress}%` }} /></div>}
        <button className="primary-button full" onClick={download} disabled={isProcessing}>
          {isProcessing ? <Loader2 className="spin" size={17} /> : <Download size={17} />}
          {isProcessing ? `Processing ${processingProgress}%` : "Download"}
        </button>
      </section>
    </div>
  );
}
