import { Star } from "lucide-react";

export function ReviewStars({ value = 0, size = "sm" }) {
  const dimension = size === "lg" ? "h-[18px] w-[18px]" : size === "md" ? "h-4 w-4" : "h-3 w-3";
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${dimension} ${star <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-border"}`}
          strokeWidth={1.4}
        />
      ))}
    </span>
  );
}