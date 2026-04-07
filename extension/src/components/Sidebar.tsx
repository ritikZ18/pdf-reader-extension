import { useSessionStore } from "@/store/session";

export default function Sidebar() {
  const { isSidebarOpen, totalPages, currentPage, setCurrentPage, viewMode, setSidebarOpen } = useSessionStore();
  if (!isSidebarOpen) return null;

  const pages = Array.from({ length: viewMode === "book" ? Math.ceil(totalPages / 2) : totalPages }, (_, index) => {
    const page = viewMode === "book" ? index * 2 + 1 : index + 1;
    const label = viewMode === "book" ? `Pages ${page}-${Math.min(page + 1, totalPages)}` : `Page ${page}`;
    return { page, label };
  });

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <strong>Pages</strong>
        <button onClick={() => setSidebarOpen(false)}>Close</button>
      </div>
      <div className="page-list">
        {pages.map((item) => {
          const active = viewMode === "book" ? currentPage === item.page || currentPage === item.page + 1 : currentPage === item.page;
          return (
            <button key={item.page} className={active ? "active" : ""} onClick={() => setCurrentPage(item.page)}>
              {item.label}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
