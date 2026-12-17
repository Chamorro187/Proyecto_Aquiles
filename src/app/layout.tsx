import type { Metadata } from "next";
import { Archivo, Archivo_Black } from "next/font/google";
import "./globals.css";
import { ThemeScript } from "@/components/theme-script";
import { I18nProvider } from "@/components/i18n-provider";
import { getLocale } from "@/lib/i18n";
import { intlLocale, translate } from "@/lib/i18n-shared";

const body = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const display = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = (es: string) => translate(locale, es);
  return {
    title: {
      default: t("Aquiles — No hay techo. Solo récords."),
      template: "%s — Aquiles",
    },
    description: t(
      "Plataforma de medición de salto vertical, análisis técnico y entrenadores certificados por federación. Mide en centímetros, entiende el vídeo y entrena con criterio.",
    ),
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    openGraph: {
      title: t("Aquiles — No hay techo. Solo récords."),
      description: t(
        "Medición de salto vertical, análisis con IA y entrenadores certificados. No hay techo. Solo récords.",
      ),
      type: "website",
      locale: intlLocale(locale).replace("-", "_"),
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className={`${body.variable} ${display.variable}`}>
        <I18nProvider locale={locale}>{children}</I18nProvider>
      </body>
    </html>
  );
}
