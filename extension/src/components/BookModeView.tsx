import { useCallback, useEffect, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSessionStore } from "@/store/session";
import PageCanvas from "./PageCanvas";

export default function BookModeView() {
  const { currentPage, totalPages, zoom, setCurrentPage } = useSessionStore();
  const leftPage = currentPage % 2 === 1 ? currentPage : Math.max(currentPage - 1, 1);
  const rightPage = leftPage + 1;

  const canGoPrev = leftPage > 1;
  const canGoNext = leftPage + 2 <= totalPages;

  const goNext = useCallback(() => {
    if (canGoNext) setCurrentPage(leftPage + 2);
  }, [canGoNext, leftPage, setCurrentPage]);

  const goPrev = useCallback(() => {
    if (canGoPrev) setCurrentPage(Math.max(leftPage - 2, 1));
  }, [canGoPrev, leftPage, setCurrentPage]);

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

  const spreadLabel = useMemo(() => (rightPage <= totalPages ? `${leftPage}-${rightPage}` : `${leftPage}`), [leftPage, rightPage, totalPages]);

  return (
    <section className="reader-stage reader-stage-book" aria-label={`Pages ${spreadLabel}`}>
      <button className="nav-arrow nav-arrow-left" onClick={goPrev} disabled={!canGoPrev} aria-label="Previous spread">
        <ChevronLeft size={24} />
      </button>
      <div className="book-spread">
        <PageCanvas pageNumber={leftPage} zoom={zoom} className="book-page-left" />
        {rightPage <= totalPages && <PageCanvas pageNumber={rightPage} zoom={zoom} className="book-page-right" />}
      </div>
      <button className="nav-arrow nav-arrow-right" onClick={goNext} disabled={!canGoNext} aria-label="Next spread">
        <ChevronRight size={24} />
      </button>
    </section>
  );
}
