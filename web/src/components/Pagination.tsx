import Link from "next/link";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
}

function pageHref(basePath: string, page: number): string {
  if (page <= 1) return basePath;
  return `${basePath}?pagina=${page}`;
}

function buildPageRange(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < total - 1) pages.push("ellipsis");

  pages.push(total);
  return pages;
}

export default function Pagination({
  currentPage,
  totalPages,
  basePath,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = buildPageRange(currentPage, totalPages);

  return (
    <nav className="pagination-nav" aria-label="Paginação de notícias">
      {currentPage > 1 && (
        <Link
          href={pageHref(basePath, currentPage - 1)}
          rel="prev"
          className="pagination-link"
        >
          ← Anterior
        </Link>
      )}

      {pages.map((entry, idx) =>
        entry === "ellipsis" ? (
          <span key={`e-${idx}`} className="pagination-ellipsis" aria-hidden="true">
            …
          </span>
        ) : entry === currentPage ? (
          <span
            key={entry}
            className="pagination-link active"
            aria-current="page"
          >
            {entry}
          </span>
        ) : (
          <Link
            key={entry}
            href={pageHref(basePath, entry)}
            className="pagination-link"
          >
            {entry}
          </Link>
        )
      )}

      {currentPage < totalPages && (
        <Link
          href={pageHref(basePath, currentPage + 1)}
          rel="next"
          className="pagination-link"
        >
          Próxima →
        </Link>
      )}
    </nav>
  );
}
