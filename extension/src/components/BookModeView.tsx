import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSessionStore } from "@/store/session";
import PageCanvas from "./PageCanvas";

const LETTER_PAGE_WIDTH = 612;
const LETTER_PAGE_HEIGHT = 792;
const MIN_BOOK_ZOOM = 32;

export default function BookModeView() {
  const stageRef = useRef<HTMLElement>(null);
  const flipTimerRef = useRef<number | null>(null);
  const { currentPage, totalPages, zoom, setCurrentPage } = useSessionStore();
  const [fitZoom, setFitZoom] = useState(70);
  const [flipDirection, setFlipDirection] = useState<"forward" | "backward" | null>(null);
  const leftPage = currentPage % 2 === 1 ? currentPage : Math.max(currentPage - 1, 1);
  const rightPage = leftPage + 1;

  const canGoPrev = leftPage > 1;
  const canGoNext = leftPage + 2 <= totalPages;

  const turnTo = useCallback((targetPage: number, direction: "forward" | "backward") => {
    if (flipDirection) return;
    setFlipDirection(direction);

    window.setTimeout(() => {
      setCurrentPage(targetPage);
    }, 150);

    if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    flipTimerRef.current = window.setTimeout(() => {
      setFlipDirection(null);
      flipTimerRef.current = null;
    }, 440);
  }, [flipDirection, setCurrentPage]);

  const goNext = useCallback(() => {
    if (canGoNext) turnTo(leftPage + 2, "forward");
  }, [canGoNext, leftPage, turnTo]);

  const goPrev = useCallback(() => {
    if (canGoPrev) turnTo(Math.max(leftPage - 2, 1), "backward");
  }, [canGoPrev, leftPage, turnTo]);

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

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateFitZoom = () => {
      const { width, height } = stage.getBoundingClientRect();
      const horizontalPadding = width >= 840 ? 168 : 48;
      const verticalPadding = 96;
      const availableWidth = Math.max(320, width - horizontalPadding);
      const availableHeight = Math.max(360, height - verticalPadding);
      const pageCount = rightPage <= totalPages ? 2 : 1;
      const widthZoom = (availableWidth / (LETTER_PAGE_WIDTH * pageCount)) * 100;
      const heightZoom = (availableHeight / LETTER_PAGE_HEIGHT) * 100;
      setFitZoom(Math.max(MIN_BOOK_ZOOM, Math.floor(Math.min(widthZoom, heightZoom, zoom))));
    };

    updateFitZoom();
    const observer = new ResizeObserver(updateFitZoom);
    observer.observe(stage);
    window.addEventListener("resize", updateFitZoom);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateFitZoom);
    };
  }, [rightPage, totalPages, zoom]);

  const spreadLabel = useMemo(() => (rightPage <= totalPages ? `${leftPage}-${rightPage}` : `${leftPage}`), [leftPage, rightPage, totalPages]);

  return (
    <section ref={stageRef} className="reader-stage reader-stage-book" aria-label={`Pages ${spreadLabel}`}>
      <button className="nav-arrow nav-arrow-left" onClick={goPrev} disabled={!canGoPrev} aria-label="Previous spread">
        <ChevronLeft size={24} />
      </button>
      <div className={`book-spread ${flipDirection ? `book-flip-${flipDirection}` : ""}`}>
        <PageCanvas pageNumber={leftPage} zoom={fitZoom} className="book-page-left" />
        {rightPage <= totalPages && <PageCanvas pageNumber={rightPage} zoom={fitZoom} className="book-page-right" />}
      </div>
      <button className="nav-arrow nav-arrow-right" onClick={goNext} disabled={!canGoNext} aria-label="Next spread">
        <ChevronRight size={24} />
      </button>
    </section>
  );
}
