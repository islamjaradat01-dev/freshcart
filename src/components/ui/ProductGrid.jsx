import ProductCard from "./ProductCard";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";
import { FiPackage } from "react-icons/fi";

export const GRID_CLASS = "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

export function ProductSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-100 p-3">
      <div className="aspect-square rounded-lg bg-gray-200" />
      <div className="mt-3 h-3 w-1/3 rounded bg-gray-200" />
      <div className="mt-2 h-4 w-full rounded bg-gray-200" />
      <div className="mt-1.5 h-4 w-2/3 rounded bg-gray-200" />
      <div className="mt-4 flex items-center justify-between">
        <div className="h-5 w-16 rounded bg-gray-200" />
        <div className="h-9 w-9 rounded-full bg-gray-200" />
      </div>
    </div>
  );
}

export default function ProductGrid({ products, isLoading, isError, onRetry, skeletons = 10, className = GRID_CLASS }) {
  if (isLoading)
    return (
      <div className={className}>
        {Array.from({ length: skeletons }).map((_, i) => (
          <ProductSkeleton key={i} />
        ))}
      </div>
    );
  if (isError) return <ErrorState onRetry={onRetry} />;
  if (!products?.length)
    return <EmptyState icon={FiPackage} title="No products found" text="Try changing your filters or search keyword." />;

  return (
    <div className={className}>
      {products.map((p) => (
        <ProductCard key={p._id} product={p} />
      ))}
    </div>
  );
}
