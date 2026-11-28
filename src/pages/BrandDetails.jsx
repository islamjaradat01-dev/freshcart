import { useParams, useSearchParams } from "react-router-dom";
import { PageHeader, PageTitle } from "../components/ui/Common";
import ProductGrid from "../components/ui/ProductGrid";
import Pagination from "../components/ui/Pagination";
import SortSelect from "../components/ui/SortSelect";
import Loader from "../components/ui/Loader";
import ErrorState from "../components/ui/ErrorState";
import { useBrand, useProducts } from "../hooks/queries";

export default function BrandDetails() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const sort = params.get("sort") ?? "";

  const { data: brand, isLoading, isError, refetch } = useBrand(id);
  const products = useProducts({ brand: id, page, limit: 20, sort });

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
  };

  if (isLoading) return <Loader fullPage />;
  if (isError || !brand)
    return (
      <div className="container-x py-16">
        <ErrorState message="This brand could not be loaded." onRetry={refetch} />
      </div>
    );

  return (
    <>
      <PageTitle title={brand.name} />
      <PageHeader
        title={brand.name}
        subtitle={`${products.data?.results ?? 0} products from ${brand.name}`}
        image={brand.image}
        breadcrumb={[{ label: "Brands", to: "/brands" }, { label: brand.name }]}
      />
      <section className="container-x py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-gray-900">Products by {brand.name}</h2>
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
