import { Star } from "lucide-react";

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const rounded = Math.round(value);
  return (
    <span className="stars" aria-label={`${value.toFixed(1)} de 5 estrellas`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={size}
          strokeWidth={1.6}
          className={index < rounded ? "" : "star-off"}
          fill={index < rounded ? "currentColor" : "none"}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
