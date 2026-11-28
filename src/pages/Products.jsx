import { useSearchParams } from "react-router-dom";
import { PageHeader, PageTitle } from "../components/ui/Common";
import ProductGrid from "../components/ui/ProductGrid";
import Pagination from "../components/ui/Pagination";
import SortSelect from "../components/ui/SortSelect";
import { useProducts } from "../hooks/queries";

export default function Products() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const sort = params.get("sort") ?? "";

  const { data, isLoading, isError, refetch, isFetching } = useProducts({ page, limit: 20, sort });

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
  };

  return (
    <>
      <PageTitle title="All Products" />
      <PageHeader
        title="All Products"
        subtitle="Explore our complete product collection"
        breadcrumb={[{ label: "All Products" }]}
      />
      <section className="container-x py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            Showing <span className="font-semibold text-gray-800">{data?.data?.length ?? 0}</span> of{" "}
            <span className="font-semibold text-gray-800">{data?.results ?? 0}</span> products
            {isFetching && !isLoading && <span className="ml-2 text-green-600">Updating…</span>}
          </p>
          <SortSelect value={sort} onChange={(v) => update("sort", v)} />
        </div>
        <ProductGrid products={data?.data} isLoading={isLoading} isError={isError} onRetry={refetch} skeletons={20} />
        <Pagination metadata={data?.metadata} onChange={(p) => update("page", String(p))} />
      </section>
    </>
  );
}
