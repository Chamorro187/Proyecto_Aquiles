import Link from "next/link";
import { ArrowUpRight, BadgeCheck, CalendarDays } from "lucide-react";
import type { Trainer } from "@/lib/types";
import { euro, initials } from "@/lib/format";
import { Stars } from "./stars";

export function TrainerCard({ trainer }: { trainer: Trainer }) {
  return (
    <article className="trainer-card">
      <div className="trainer-card-top">
        <span className="avatar avatar-lg trainer-avatar">{initials(trainer.displayName)}</span>
        <div className="trainer-card-id">
          <h3>{trainer.displayName}</h3>
          <p>{trainer.federation}</p>
        </div>
        {trainer.verified ? (
          <span className="badge badge-verified">
            <BadgeCheck size={12} /> Verificado
          </span>
        ) : (
          <span className="badge badge-pending">En revisión</span>
        )}
      </div>

      <div className="trainer-rating">
        <Stars value={trainer.rating} />
        <b>{trainer.rating.toFixed(1)}</b>
        <span>({trainer.ratingCount})</span>
        <span className="trainer-dot">·</span>
        <span>{trainer.sessionsCount} sesiones</span>
      </div>

      <div className="trainer-tags">
        {trainer.specialties.slice(0, 3).map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>

      <p className="trainer-bio">{trainer.bio}</p>

      <div className="trainer-meta">
        <span>
          <CalendarDays size={14} /> {trainer.availability[0] ?? "Consultar"}
        </span>
        <span>{trainer.languages.join(" · ")}</span>
      </div>

      <div className="trainer-card-foot">
        <div>
          <strong>{euro(trainer.priceCents)}</strong>
          <span> / sesión</span>
        </div>
        <Link href={`/entrenadores/${trainer.id}`} className="btn btn-outline btn-sm">
          Ver perfil <ArrowUpRight size={14} />
        </Link>
      </div>
    </article>
  );
}
