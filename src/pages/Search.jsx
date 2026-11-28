import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiFilter, FiX, FiSearch } from "react-icons/fi";
import { Breadcrumb, PageTitle } from "../components/ui/Common";
import ProductGrid from "../components/ui/ProductGrid";
import Pagination from "../components/ui/Pagination";
import SortSelect from "../components/ui/SortSelect";
import { useBrands, useCategories, useProducts } from "../hooks/queries";

function FilterSection({ title, children }) {
  return (
    <div className="border-b border-gray-100 py-5 first:pt-0 last:border-0">
      <h3 className="mb-3 text-sm font-bold text-gray-900">{title}</h3>
      {children}
    </div>
  );
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [drawer, setDrawer] = useState(false);

  const keyword = params.get("keyword") ?? "";
  const categories = params.get("category")?.split(",").filter(Boolean) ?? [];
  const brand = params.get("brand") ?? "";
  const priceGte = params.get("priceGte") ?? "";
  const priceLte = params.get("priceLte") ?? "";
  const sort = params.get("sort") ?? "";
  const page = Number(params.get("page")) || 1;

  const [kw, setKw] = useState(keyword);
  const [minPrice, setMinPrice] = useState(priceGte);
  const [maxPrice, setMaxPrice] = useState(priceLte);
  useEffect(() => setKw(keyword), [keyword]);
  useEffect(() => {
    setMinPrice(priceGte);
    setMaxPrice(priceLte);
  }, [priceGte, priceLte]);

  const { data: catRes } = useCategories();
  const { data: brandRes } = useBrands({ limit: 100 });

  // The API's `keyword` filter returns no results, so keyword searches load every product
  // matching the other filters and match title / category / brand / description client-side.
  const PER_PAGE = 20;
  const apiFilters = { sort, brand, "category[in]": categories, "price[gte]": priceGte, "price[lte]": priceLte };
  const query = useProducts(keyword ? { ...apiFilters, limit: 200 } : { ...apiFilters, page, limit: PER_PAGE });
  const { isLoading, isError, refetch } = query;

  const data = useMemo(() => {
    const res = query.data;
    if (!res || !keyword) return res;
    const q = keyword.toLowerCase();
    const matched = (res.data ?? []).filter((p) =>
      [p.title, p.description, p.category?.name, p.brand?.name, ...(p.subcategory ?? []).map((s) => s.name)]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(q))
    );
    const numberOfPages = Math.max(1, Math.ceil(matched.length / PER_PAGE));
    const current = Math.min(page, numberOfPages);
    return {
      results: matched.length,
      metadata: { currentPage: current, numberOfPages, limit: PER_PAGE },
      data: matched.slice((current - 1) * PER_PAGE, current * PER_PAGE),
    };
  }, [query.data, keyword, page]);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in changes)) next.delete("page");
    setParams(next);
  };

  const toggleCategory = (id) => {
    const set = new Set(categories);
    set.has(id) ? set.delete(id) : set.add(id);
    update({ category: [...set].join(",") });
  };

  const activeCount = categories.length + (brand ? 1 : 0) + (priceGte || priceLte ? 1 : 0) + (keyword ? 1 : 0);

  const filters = (
    <div>
      <FilterSection title="Search">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update({ keyword: kw.trim() });
          }}
          className="relative"
        >
          <input value={kw} onChange={(e) => setKw(e.target.value)} placeholder="Keyword..." className="input pr-10" />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-600" aria-label="Apply keyword">
            <FiSearch />
          </button>
        </form>
      </FilterSection>
      <FilterSection title="Categories">
        <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
          {(catRes?.data ?? []).map((c) => (
            <label key={c._id} className="flex cursor-pointer items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
              <input
                type="checkbox"
                checked={categories.includes(c._id)}
                onChange={() => toggleCategory(c._id)}
                className="h-4 w-4 accent-green-600"
              />
              {c.name}
            </label>
          ))}
        </div>
      </FilterSection>
      <FilterSection title="Price range (EGP)">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update({ priceGte: minPrice, priceLte: maxPrice });
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="Min" className="input" />
            <input type="number" min="0" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Max" className="input" />
          </div>
          <button type="submit" className="btn-outline w-full !py-2">
            Apply price
          </button>
        </form>
      </FilterSection>
      <FilterSection title="Brands">
        <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
            <input type="radio" name="brand" checked={!brand} onChange={() => update({ brand: "" })} className="h-4 w-4 accent-green-600" />
            All brands
          </label>
          {(brandRes?.data ?? []).map((b) => (
            <label key={b._id} className="flex cursor-pointer items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
              <input
                type="radio"
                name="brand"
                checked={brand === b._id}
                onChange={() => update({ brand: b._id })}
                className="h-4 w-4 accent-green-600"
              />
              {b.name}
            </label>
          ))}
        </div>
      </FilterSection>
      {activeCount > 0 && (
        <button onClick={() => setParams(new URLSearchParams())} className="btn-ghost mt-4 w-full">
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <>
      <PageTitle title={keyword ? `Search: ${keyword}` : "Search Products"} />
      <section className="container-x py-8">
        <Breadcrumb items={[{ label: "Search" }]} />
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
              {keyword ? (
                <>
                  Results for <span className="text-green-600">&ldquo;{keyword}&rdquo;</span>
                </>
              ) : (
                "Search Products"
              )}
            </h1>
            <p className="mt-1 text-sm text-gray-500">{data?.results ?? 0} products found</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setDrawer(true)} className="btn-ghost !py-2 lg:hidden">
              <FiFilter /> Filters {activeCount > 0 && `(${activeCount})`}
            </button>
            <SortSelect value={sort} onChange={(v) => update({ sort: v })} />
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="card hidden h-fit p-5 lg:sticky lg:top-24 lg:block">{filters}</aside>
          <div>
            <ProductGrid
              products={data?.data}
              isLoading={isLoading}
              isError={isError}
              onRetry={refetch}
              className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4"
            />
            <Pagination metadata={data?.metadata} onChange={(p) => update({ page: String(p) })} />
          </div>
        </div>
      </section>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <aside className="absolute right-0 top-0 h-full w-80 max-w-[85%] overflow-y-auto bg-white p-5 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <button onClick={() => setDrawer(false)} className="rounded-lg p-2 hover:bg-gray-100" aria-label="Close filters">
                <FiX />
              </button>
            </div>
            {filters}
          </aside>
        </div>
      )}
    </>
  );
}
