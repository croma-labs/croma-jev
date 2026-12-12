import type { Metadata } from "next";
import { Geist, Victor_Mono } from "next/font/google";

import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const victor = Victor_Mono({ variable: "--font-victor", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://typesafe.usecroma.com"),
  title: "Decisiones sobre datos públicos · Croma + TypeSafe AI",
  description:
    "Croma trae registros oficiales de Colombia, Jev de TypeSafe AI responde preguntas sobre cada uno y unas reglas a la vista deciden qué hacer.",
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${geist.variable} ${victor.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
