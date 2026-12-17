"use client";

import Link from "next/link";
import { useI18n } from "./i18n-provider";

export function Wordmark({ href = "/" }: { href?: string }) {
  const { t } = useI18n();
  return (
    <Link href={href} className="brand" aria-label={t("Aquiles, inicio")}>
      <span className="brand-mark" aria-hidden="true">
        <img src="/aquiles-logo.png" alt="" width={38} height={35} />
      </span>
      <span className="brand-word">AQUILES</span>
      <span className="brand-sub">{t("salto")}</span>
    </Link>
  );
}
