import { FiMinus, FiPlus } from "react-icons/fi";
import { Spinner } from "./Loader";

export default function QuantityStepper({ value, onChange, min = 0, max = 999, loading = false, size = "md" }) {
  const box = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  return (
    <div className="inline-flex items-center rounded-lg border border-gray-200 bg-white">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={loading || value <= min}
        className={`${box} flex items-center justify-center rounded-l-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40`}
        aria-label="Decrease quantity"
      >
        <FiMinus size={14} />
      </button>
      <span className="flex min-w-10 items-center justify-center text-sm font-semibold">
        {loading ? <Spinner className="h-4 w-4 text-green-600" /> : value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={loading || value >= max}
        className={`${box} flex items-center justify-center rounded-r-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40`}
        aria-label="Increase quantity"
      >
        <FiPlus size={14} />
      </button>
    </div>
  );
}
