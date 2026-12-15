import type { Metadata } from "next";
import { Archivo, Archivo_Black } from "next/font/google";
import "./globals.css";
import { ThemeScript } from "@/components/theme-script";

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

export const metadata: Metadata = {
  title: {
    default: "Aquiles · Mide tu salto. Corrige tu técnica.",
    template: "%s · Aquiles",
  },
  description:
    "Plataforma de medición de salto vertical, análisis técnico y entrenadores certificados por federación. Mide en centímetros, entiende el vídeo y entrena con criterio.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  openGraph: {
    title: "Aquiles · Mide tu salto",
    description:
      "Medición de salto vertical, análisis con IA y entrenadores certificados. Todo en un mismo sitio.",
    type: "website",
    locale: "es_ES",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className={`${body.variable} ${display.variable}`}>{children}</body>
    </html>
  );
}
