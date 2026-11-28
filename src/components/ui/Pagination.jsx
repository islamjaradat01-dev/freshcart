import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

function pageList(current, total) {
  const pages = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…" + p);
    out.push(p);
  });
  return out;
}

export default function Pagination({ metadata, onChange }) {
  const current = metadata?.currentPage ?? 1;
  const total = metadata?.numberOfPages ?? 1;
  if (total <= 1) return null;

  const go = (p) => {
    if (p < 1 || p > total || p === current) return;
    onChange(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const base = "flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition";

  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <button
        onClick={() => go(current - 1)}
        disabled={current === 1}
        className={`${base} border-gray-200 hover:bg-gray-50 disabled:opacity-40`}
        aria-label="Previous page"
      >
        <FiChevronLeft />
      </button>
      {pageList(current, total).map((p) =>
        typeof p === "string" ? (
          <span key={p} className="px-1 text-gray-400">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => go(p)}
            aria-current={p === current ? "page" : undefined}
            className={`${base} ${p === current ? "border-green-600 bg-green-600 text-white" : "border-gray-200 hover:border-green-300 hover:bg-green-50"}`}
          >
            {p}
          </button>
        )
      )}
      <button
        onClick={() => go(current + 1)}
        disabled={current === total}
        className={`${base} border-gray-200 hover:bg-gray-50 disabled:opacity-40`}
        aria-label="Next page"
      >
        <FiChevronRight />
      </button>
    </nav>
  );
}
