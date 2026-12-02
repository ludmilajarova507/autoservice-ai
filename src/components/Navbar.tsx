"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Phone, Wrench, X } from "lucide-react";

interface NavbarProps {
  brandName: string;
  phone: string;
  ctaLabel: string;
}

const NAV_LINKS = [
  { href: "#services", label: "Услуги и цены" },
  { href: "#process", label: "Этапы работы" },
  { href: "#faq", label: "Вопросы и ответы" },
  { href: "#booking", label: "Запись" },
];

export function Navbar({ brandName, phone, ctaLabel }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#1F1B16]/10 bg-[#F7F4EE]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-6 md:px-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#1F1B16] transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2410C]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1F1B16] text-[#F7F4EE]">
            <Wrench className="h-4 w-4" strokeWidth={1.5} />
          </span>
          <span className="text-[17px] font-semibold tracking-tight">
            {brandName}
          </span>
        </Link>

        <nav aria-label="Основная навигация" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[14px] font-medium text-[#5E554A] transition-colors duration-150 hover:text-[#1F1B16] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2410C]"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/admin"
            className="text-[14px] font-medium text-[#7B7266] transition-colors duration-150 hover:text-[#1F1B16] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2410C]"
          >
            Админка
          </Link>
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <a
            href={`tel:${phone.replace(/[^\d+]/g, "")}`}
            className="flex items-center gap-2 font-mono text-[13px] text-[#5E554A] tabular-nums transition-colors duration-150 hover:text-[#1F1B16]"
          >
            <Phone className="h-4 w-4 text-[#7B7266]" strokeWidth={1.5} />
            <span>{phone}</span>
          </a>
          <a
            href="#booking"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#1F1B16] px-4 text-[14px] font-medium text-[#F7F4EE] transition-[background-color,transform] duration-150 hover:bg-[#332D25] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
          >
            {ctaLabel}
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#1F1B16]/10 bg-[#FDFBF7] text-[#1F1B16] transition-colors duration-150 hover:bg-[#EFE9DF] md:hidden"
        >
          {mobileOpen ? (
            <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
          ) : (
            <Menu className="h-[18px] w-[18px]" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#1F1B16]/10 bg-[#F7F4EE] px-6 py-4 md:hidden">
          <nav aria-label="Мобильная навигация" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex h-11 items-center rounded-lg px-2 text-[15px] font-medium text-[#1F1B16] transition-colors duration-150 hover:bg-[#EFE9DF]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex h-11 items-center rounded-lg px-2 text-[15px] font-medium text-[#5E554A] transition-colors duration-150 hover:bg-[#EFE9DF]"
            >
              Админка
            </Link>
            <a
              href={`tel:${phone.replace(/[^\d+]/g, "")}`}
              className="mt-2 flex h-11 items-center gap-2 px-2 font-mono text-[14px] text-[#5E554A] tabular-nums"
            >
              <Phone className="h-4 w-4 text-[#7B7266]" strokeWidth={1.5} />
              <span>{phone}</span>
            </a>
            <a
              href="#booking"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex h-11 items-center justify-center rounded-lg bg-[#1F1B16] px-4 text-[15px] font-medium text-[#F7F4EE]"
            >
              {ctaLabel}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
