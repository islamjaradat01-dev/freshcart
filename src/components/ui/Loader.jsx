export function Spinner({ className = "h-4 w-4" }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}

export default function Loader({ fullPage = false }) {
  return (
    <div className={`flex items-center justify-center ${fullPage ? "min-h-[60vh]" : "py-16"}`}>
      <Spinner className="h-10 w-10 text-green-600" />
    </div>
  );
}
