import React, { useCallback, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { FileText, Loader2, ShieldCheck, Upload } from "lucide-react";
import { savePDF } from "@/store/pdf-cache";
import "./popup.css";

function Popup() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setDragOver] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openFile = useCallback(async (file: File) => {
    setError(null);
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Choose a PDF file.");
      return;
    }

    setLoading(true);
    try {
      const metadata = await savePDF(file);
      await chrome.storage.local.set({ lastDocument: metadata });
      const url = chrome.runtime.getURL(`viewer.html?docId=${encodeURIComponent(metadata.id)}`);
      await chrome.tabs.create({ url });
      window.close();
    } catch (err: any) {
      setError(err?.message || "Could not open that PDF.");
      setLoading(false);
    }
  }, []);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) openFile(file);
  };

  return (
    <main className="popup-shell">
      <header className="popup-header">
        <img src="icons/icon-48.png" width="40" height="40" alt="" />
        <div>
          <h1>Zero-PDF</h1>
          <p>Private PDF reading for Chrome and Edge.</p>
        </div>
      </header>

      <button
        className={`drop-zone ${isDragOver ? "drag-over" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          handleFiles(event.dataTransfer.files);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        disabled={isLoading}
      >
        <span className="drop-icon">{isLoading ? <Loader2 className="spin" size={34} /> : isDragOver ? <FileText size={34} /> : <Upload size={34} />}</span>
        <strong>{isLoading ? "Preparing viewer" : isDragOver ? "Drop PDF here" : "Open a PDF"}</strong>
        <small>Your file stays in this browser. It is not uploaded.</small>
      </button>

      <input ref={inputRef} type="file" accept="application/pdf,.pdf" hidden onChange={(event) => handleFiles(event.target.files)} />

      {error && <p className="popup-error">{error}</p>}

      <footer>
        <ShieldCheck size={15} /> Local processing. IndexedDB handoff. Zero tracking.
      </footer>
    </main>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Popup />);
