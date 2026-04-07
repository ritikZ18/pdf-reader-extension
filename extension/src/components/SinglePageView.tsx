import { useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSessionStore } from "@/store/session";
import PageCanvas from "./PageCanvas";

export default function SinglePageView() {
  const { currentPage, totalPages, zoom, nextPage, prevPage } = useSessionStore();

  const goNext = useCallback(() => {
    if (currentPage < totalPages) nextPage();
  }, [currentPage, totalPages, nextPage]);

  const goPrev = useCallback(() => {
    if (currentPage > 1) prevPage();
  }, [currentPage, prevPage]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        goNext();
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goNext, goPrev]);

  return (
    <section className="reader-stage">
      <button className="nav-arrow nav-arrow-left" onClick={goPrev} disabled={currentPage <= 1} aria-label="Previous page">
        <ChevronLeft size={24} />
      </button>
      <div className="single-page-shell">
        <PageCanvas pageNumber={currentPage} zoom={zoom} />
      </div>
      <button className="nav-arrow nav-arrow-right" onClick={goNext} disabled={currentPage >= totalPages} aria-label="Next page">
        <ChevronRight size={24} />
      </button>
    </section>
  );
}
