import { Star } from "lucide-react";
import { getT } from "@/lib/i18n";

export async function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const { t } = await getT();
  const rounded = Math.round(value);
  return (
    <span className="stars" aria-label={t("{value} de 5 estrellas", { value: value.toFixed(1) })}>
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
