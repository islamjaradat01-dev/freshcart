import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { PageHeader, PageTitle } from "../components/ui/Common";
import ErrorState from "../components/ui/ErrorState";
import { useCategories } from "../hooks/queries";

export default function Categories() {
  const { data, isLoading, isError, refetch } = useCategories();
  const categories = data?.data ?? [];

  return (
    <>
      <PageTitle title="Categories" />
      <PageHeader title="All Categories" subtitle="Browse our wide range of product categories" breadcrumb={[{ label: "Categories" }]} />
      <section className="container-x py-10">
        {isError ? (
          <ErrorState onRetry={refetch} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {isLoading
              ? Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="animate-pulse rounded-2xl border border-gray-100 p-4">
                    <div className="aspect-square rounded-xl bg-gray-200" />
                    <div className="mx-auto mt-4 h-4 w-2/3 rounded bg-gray-200" />
                  </div>
                ))
              : categories.map((c) => (
                  <Link
                    key={c._id}
                    to={`/categories/${c._id}`}
                    className="group rounded-2xl border border-gray-100 bg-white p-4 text-center transition hover:-translate-y-1 hover:border-green-200 hover:shadow-lg hover:shadow-green-100"
                  >
                    <div className="overflow-hidden rounded-xl bg-gray-50">
                      <img src={c.image} alt={c.name} loading="lazy" className="aspect-square w-full object-cover transition duration-500 group-hover:scale-110" />
                    </div>
                    <h3 className="mt-4 font-semibold text-gray-800 group-hover:text-green-700">{c.name}</h3>
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-green-600 opacity-0 transition group-hover:opacity-100">
                      View products <FiArrowRight />
                    </span>
                  </Link>
                ))}
          </div>
        )}
      </section>
    </>
  );
}
