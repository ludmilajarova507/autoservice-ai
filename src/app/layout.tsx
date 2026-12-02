import type { Metadata } from "next";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Апекс Сервис — Точная диагностика и ремонт автомобилей",
  description:
    "Автотехцентр с прозрачным прайсом, гарантией на работы и мгновенным ИИ-ассистентом на базе знаний мастеров.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" data-type="service">
      <head>
        <meta name="page-type" content="service" />
        <meta name="site-kind" content="other" />
      </head>
      <body className="font-sans antialiased selection:bg-[#C2410C]/15 selection:text-[#1F1B16]">
        {children}
      </body>
    </html>
  );
}
