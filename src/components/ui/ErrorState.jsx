import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

export default function ErrorState({ message = "We couldn't load this content.", onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-red-50/50 px-6 py-14 text-center">
      <FiAlertTriangle className="text-red-500" size={36} />
      <h3 className="mt-4 font-bold text-gray-800">Something went wrong</h3>
      <p className="mt-1 text-sm text-gray-500">{message}</p>
      {onRetry && (
        <button onClick={() => onRetry()} className="btn-outline mt-5">
          <FiRefreshCw /> Try again
        </button>
      )}
    </div>
  );
}
