"use client";

import Link from "next/link";
import { GraduationCap, UserRound } from "lucide-react";
import { useI18n } from "./i18n-provider";

type RoleTab = "player" | "trainer";

function buildHref(
  basePath: string,
  role: RoleTab,
  keep?: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();
  params.set("rol", role === "trainer" ? "entrenador" : "jugador");
  if (keep) {
    for (const [key, value] of Object.entries(keep)) {
      if (value) params.set(key, value);
    }
  }
  return `${basePath}?${params.toString()}`;
}

export function RoleTabs({
  basePath,
  active,
  keep,
}: {
  basePath: "/acceder" | "/registro";
  active: RoleTab;
  keep?: Record<string, string | undefined>;
}) {
  const { t } = useI18n();
  const tabs: { id: RoleTab; title: string; hint: string; icon: React.ElementType }[] = [
    { id: "player", title: t("Jugador"), hint: t("Mido y entreno mi salto"), icon: UserRound },
    { id: "trainer", title: t("Entrenador"), hint: t("Entreno y cobro sesiones"), icon: GraduationCap },
  ];

  return (
    <div className="role-tabs" role="tablist" aria-label={t("Elige tu rol")}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const selected = active === tab.id;
        return (
          <Link
            key={tab.id}
            href={buildHref(basePath, tab.id, keep)}
            role="tab"
            aria-selected={selected}
            className={`role-tab${selected ? " active" : ""}`}
          >
            <span className="role-tab-icon">
              <Icon size={17} />
            </span>
            <span>
              <strong>{tab.title}</strong>
              <small>{tab.hint}</small>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
