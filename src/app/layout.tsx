import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Апекс Сервис — Точная диагностика и ремонт автомобилей в Ташкенте",
  description:
    "Автотехцентр полного цикла в Ташкенте: компьютерная диагностика, ТО, ремонт ДВС и ходовой с гарантией до 24 месяцев и ценами в сумах.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#111B13",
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
      <body className="bg-[#111B13] font-sans text-[#F7FCF6] antialiased selection:bg-[#3E1012] selection:text-[#F7FCF6]">
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="afterInteractive"
        />
        {children}
      </body>
    </html>
  );
}
