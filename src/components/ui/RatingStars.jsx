import { FaStar, FaStarHalfStroke, FaRegStar } from "react-icons/fa6";

export default function RatingStars({ value = 0, size = 14, onChange }) {
  return (
    <div className="flex items-center gap-0.5 text-amber-400" aria-label={`Rated ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const Icon = value >= i ? FaStar : value >= i - 0.5 ? FaStarHalfStroke : FaRegStar;
        if (!onChange) return <Icon key={i} size={size} />;
        return (
          <button
            type="button"
            key={i}
            onClick={() => onChange(i)}
            aria-label={`${i} star${i > 1 ? "s" : ""}`}
            className="transition hover:scale-110"
          >
            <Icon size={size} />
          </button>
        );
      })}
    </div>
  );
}
