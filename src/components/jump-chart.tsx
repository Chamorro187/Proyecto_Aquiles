import type { JumpSession } from "@/lib/types";
import { dateShort } from "@/lib/format";
import { getT } from "@/lib/i18n";

export async function JumpChart({
  sessions,
  height = 260,
  compact = false,
}: {
  sessions: JumpSession[];
  height?: number;
  compact?: boolean;
}) {
  const { locale, t } = await getT();
  const ordered = [...sessions].sort(
    (a, b) => new Date(a.measuredAt).getTime() - new Date(b.measuredAt).getTime(),
  );
  if (ordered.length < 2) {
    return (
      <div className="chart-empty">
        <span>{t("Necesitas al menos dos saltos para ver la tendencia.")}</span>
      </div>
    );
  }

  const width = 760;
  const padX = compact ? 10 : 44;
  const padY = compact ? 10 : 30;
  const all = ordered.map((s) => s.heightCm);
  const minValue = Math.floor(Math.min(...all) - 3);
  const maxValue = Math.ceil(Math.max(...all) + 3);
  const minTime = new Date(ordered[0].measuredAt).getTime();
  const maxTime = new Date(ordered[ordered.length - 1].measuredAt).getTime();
  const spanTime = Math.max(1, maxTime - minTime);
  const spanValue = Math.max(1, maxValue - minValue);

  const x = (time: string) =>
    padX + ((new Date(time).getTime() - minTime) / spanTime) * (width - padX * 2);
  const y = (value: number) =>
    height - padY - ((value - minValue) / spanValue) * (height - padY * 2);

  const standing = ordered.filter((s) => s.modality === "standing");
  const approach = ordered.filter((s) => s.modality === "approach");

  function pathFor(items: JumpSession[]): string {
    return items.map((item, index) => `${index === 0 ? "M" : "L"}${x(item.measuredAt).toFixed(1)},${y(item.heightCm).toFixed(1)}`).join(" ");
  }

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    value: minValue + spanValue * ratio,
    y: y(minValue + spanValue * ratio),
  }));

  return (
    <div className={`jump-chart${compact ? " compact" : ""}`}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={t("Evolución de la altura de salto en centímetros")}
      >
        <defs>
          <linearGradient id="areaApproach" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {!compact &&
          gridLines.map((line, index) => (
            <g key={index}>
              <line
                x1={padX}
                x2={width - padX}
                y1={line.y}
                y2={line.y}
                stroke="var(--line)"
                strokeDasharray="3 5"
                strokeWidth="1"
              />
              <text x={4} y={line.y + 3} fill="var(--ink-3)" fontSize="9" fontFamily="var(--font-archivo)">
                {Math.round(line.value)}
              </text>
            </g>
          ))}

        {approach.length > 1 && (
          <>
            <path d={`${pathFor(approach)} L${x(approach[approach.length - 1].measuredAt)},${height - padY} L${x(approach[0].measuredAt)},${height - padY} Z`} fill="url(#areaApproach)" />
            <path d={pathFor(approach)} fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
          </>
        )}
        {standing.length > 1 && (
          <path
            d={pathFor(standing)}
            fill="none"
            stroke="var(--blue)"
            strokeWidth="1.8"
            strokeDasharray="5 5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {ordered.map((session) => {
          const color = session.modality === "approach" ? "var(--accent)" : "var(--blue)";
          const mode = session.modality === "approach" ? t("carrera") : t("parado");
          return (
            <g key={session.id}>
              <circle cx={x(session.measuredAt)} cy={y(session.heightCm)} r={3.2} fill="var(--surface)" stroke={color} strokeWidth="2" />
              <title>{`${dateShort(session.measuredAt, locale)} · ${session.heightCm} cm · ${mode}`}</title>
            </g>
          );
        })}

        {!compact && (
          <>
            <text x={padX} y={height - 8} fill="var(--ink-3)" fontSize="9" fontFamily="var(--font-archivo)">
              {dateShort(ordered[0].measuredAt, locale)}
            </text>
            <text x={width - padX} y={height - 8} textAnchor="end" fill="var(--ink-3)" fontSize="9" fontFamily="var(--font-archivo)">
              {dateShort(ordered[ordered.length - 1].measuredAt, locale)}
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
