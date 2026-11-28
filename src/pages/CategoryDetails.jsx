import { useParams, useSearchParams } from "react-router-dom";
import { PageHeader, PageTitle } from "../components/ui/Common";
import ProductGrid from "../components/ui/ProductGrid";
import Pagination from "../components/ui/Pagination";
import SortSelect from "../components/ui/SortSelect";
import Loader from "../components/ui/Loader";
import ErrorState from "../components/ui/ErrorState";
import { useCategory, useCategorySubcategories, useProducts } from "../hooks/queries";

export default function CategoryDetails() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const sort = params.get("sort") ?? "";

  const { data: category, isLoading, isError, refetch } = useCategory(id);
  const { data: subcategories = [] } = useCategorySubcategories(id);
  const products = useProducts({ "category[in]": id, page, limit: 20, sort });

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
  };

  if (isLoading) return <Loader fullPage />;
  if (isError || !category)
    return (
      <div className="container-x py-16">
        <ErrorState message="This category could not be loaded." onRetry={refetch} />
      </div>
    );

  return (
    <>
      <PageTitle title={category.name} />
      <PageHeader
        title={category.name}
        subtitle={`${products.data?.results ?? 0} products available in ${category.name}`}
        image={category.image}
        breadcrumb={[{ label: "Categories", to: "/categories" }, { label: category.name }]}
      />
      <section className="container-x py-10">
        {subcategories.length > 0 && (
          <div className="mb-8">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500">Subcategories</h2>
            <div className="flex flex-wrap gap-2">
              {subcategories.map((s) => (
                <span key={s._id} className="rounded-full border border-green-200 bg-green-50 px-4 py-1.5 text-sm font-medium text-green-700">
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-gray-900">Products</h2>
          <SortSelect value={sort} onChange={(v) => update("sort", v)} />
        </div>
        <ProductGrid
          products={products.data?.data}
          isLoading={products.isLoading}
          isError={products.isError}
          onRetry={products.refetch}
        />
        <Pagination metadata={products.data?.metadata} onChange={(p) => update("page", String(p))} />
      </section>
    </>
  );
}
