import { FormEvent, useEffect, useState } from "react";
import { BookOpen, Download, FileText, Menu, Palette, Upload, ZoomIn, ZoomOut } from "lucide-react";
import { useSessionStore } from "@/store/session";

export default function Toolbar() {
  const {
    currentPage,
    totalPages,
    zoom,
    viewMode,
    setCurrentPage,
    setZoom,
    zoomIn,
    zoomOut,
    setViewMode,
    isSidebarOpen,
    setSidebarOpen,
    setColorPickerOpen,
    setDownloadModalOpen
  } = useSessionStore();
  const [pageInput, setPageInput] = useState(String(currentPage));

  useEffect(() => {
    if (document.activeElement?.id !== "page-input") setPageInput(String(currentPage));
  }, [currentPage]);

  const handlePageSubmit = (event: FormEvent) => {
    event.preventDefault();
    const page = Number.parseInt(pageInput, 10);
    if (Number.isFinite(page) && page >= 1 && page <= totalPages) setCurrentPage(page);
    else setPageInput(String(currentPage));
  };

  const openPopup = () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("popup.html") });
  };

  return (
    <header className="toolbar">
      <div className="toolbar-cluster">
        <button className={`icon-button ${isSidebarOpen ? "active" : ""}`} onClick={() => setSidebarOpen(!isSidebarOpen)} aria-label="Toggle pages">
          <Menu size={18} />
        </button>
        <img src="icons/icon-32.png" width="28" height="28" alt="" />
        <strong className="brand-label">Zero-PDF</strong>
        <button className="icon-button" onClick={openPopup} title="Open another PDF" aria-label="Open another PDF">
          <Upload size={18} />
        </button>
      </div>

      <div className="toolbar-cluster toolbar-center">
        <form className="page-form" onSubmit={handlePageSubmit}>
          <input id="page-input" value={pageInput} onChange={(event) => setPageInput(event.target.value)} aria-label="Current page" />
          <span>of {totalPages}</span>
        </form>
        <button className="icon-button" onClick={zoomOut} disabled={zoom <= 25} aria-label="Zoom out">
          <ZoomOut size={17} />
        </button>
        <button className="zoom-reset" onClick={() => setZoom(100)}>{zoom}%</button>
        <button className="icon-button" onClick={zoomIn} disabled={zoom >= 400} aria-label="Zoom in">
          <ZoomIn size={17} />
        </button>
        <div className="segmented-control" aria-label="Reading mode">
          <button className={viewMode === "single" ? "active" : ""} onClick={() => setViewMode("single")}>
            <FileText size={15} /> Single
          </button>
          <button className={viewMode === "book" ? "active" : ""} onClick={() => setViewMode("book")}>
            <BookOpen size={15} /> Book
          </button>
        </div>
      </div>

      <div className="toolbar-cluster">
        <button className="icon-button" onClick={() => setColorPickerOpen(true)} aria-label="Choose color theme">
          <Palette size={18} />
        </button>
        <button className="icon-button emphasized" onClick={() => setDownloadModalOpen(true)} aria-label="Download processed PDF">
          <Download size={18} />
        </button>
      </div>
    </header>
  );
}
