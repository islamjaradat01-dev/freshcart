import { Link, useSearchParams } from "react-router-dom";
import { PageHeader, PageTitle } from "../components/ui/Common";
import Pagination from "../components/ui/Pagination";
import ErrorState from "../components/ui/ErrorState";
import { useBrands } from "../hooks/queries";

export default function Brands() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const { data, isLoading, isError, refetch } = useBrands({ page, limit: 20 });

  return (
    <>
      <PageTitle title="Brands" />
      <PageHeader title="Top Brands" subtitle="Shop your favourite brands in one place" breadcrumb={[{ label: "Brands" }]} />
      <section className="container-x py-10">
        {isError ? (
          <ErrorState onRetry={refetch} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {isLoading
              ? Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-gray-100" />
                ))
              : (data?.data ?? []).map((b) => (
                  <Link
                    key={b._id}
                    to={`/brands/${b._id}`}
                    className="group flex flex-col items-center rounded-2xl border border-gray-100 bg-white p-4 transition hover:-translate-y-1 hover:border-green-200 hover:shadow-lg hover:shadow-green-100"
                  >
                    <img src={b.image} alt={b.name} loading="lazy" className="aspect-[4/3] w-full object-contain transition group-hover:scale-105" />
                    <h3 className="mt-2 text-sm font-semibold text-gray-700 group-hover:text-green-700">{b.name}</h3>
                  </Link>
                ))}
          </div>
        )}
        <Pagination metadata={data?.metadata} onChange={(p) => setParams({ page: String(p) })} />
      </section>
    </>
  );
}
