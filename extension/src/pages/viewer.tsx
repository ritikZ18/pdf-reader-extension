import { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { AlertCircle, Loader2 } from "lucide-react";
import AccessibilityPanel from "@/components/AccessibilityPanel";
import BookModeView from "@/components/BookModeView";
import DownloadDialog from "@/components/DownloadDialog";
import Sidebar from "@/components/Sidebar";
import SinglePageView from "@/components/SinglePageView";
import ThemeDialog from "@/components/ThemeDialog";
import Toolbar from "@/components/Toolbar";
import { getPDF } from "@/store/pdf-cache";
import { useSessionStore } from "@/store/session";
import { loadPDFDocument, renderPageThumbnail } from "@/utils/pdf-helpers";
import "./viewer.css";

function ViewerApp() {
  const { rawBuffer, fileName, viewMode, setFile, setThumbnail, setLoading, isLoading } = useSessionStore();
  const [error, setError] = useState<string | null>(null);
  const docId = useMemo(() => new URLSearchParams(window.location.search).get("docId"), []);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      if (!docId) {
        setError("No PDF was provided. Open a file from the extension popup.");
        return;
      }

      setLoading(true);
      try {
        const cached = await getPDF(docId);
        if (!cached) throw new Error("The cached PDF was not found. Re-open it from the popup.");
        const pdfDoc = await loadPDFDocument(cached.buffer);
        if (cancelled) return;
        setFile(cached.buffer, cached.fileName, pdfDoc.numPages);
        const thumb = await renderPageThumbnail(pdfDoc, 1, 360);
        if (!cancelled) setThumbnail(thumb);
      } catch (err: any) {
        if (!cancelled) setError(err?.message || "Could not load the PDF.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    hydrate();
    return () => {
      cancelled = true;
    };
  }, [docId, setFile, setLoading, setThumbnail]);

  if (isLoading || (!rawBuffer && !error)) {
    return (
      <main className="viewer-loading">
        <Loader2 className="spin" size={34} />
        <h1>Preparing PDF</h1>
        <p>Loading the local file into the extension viewer.</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="viewer-error">
        <AlertCircle size={34} />
        <h1>Viewer unavailable</h1>
        <p>{error}</p>
      </main>
    );
  }

  return (
    <div className="viewer-app">
      <Toolbar />
      <Sidebar />
      <main className="viewer-main" aria-label={fileName || "PDF viewer"}>
        {viewMode === "single" ? <SinglePageView /> : <BookModeView />}
      </main>
      <ThemeDialog />
      <DownloadDialog />
      <AccessibilityPanel />
    </div>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<ViewerApp />);
