"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Phone, Wrench, X } from "lucide-react";

interface NavbarProps {
  brandName: string;
  phone: string;
  ctaLabel: string;
}

const NAV_LINKS = [
  { href: "#services", label: "Услуги" },
  { href: "#bento", label: "Стандарты" },
  { href: "#process", label: "Этапы" },
  { href: "#faq", label: "Вопросы" },
  { href: "#booking", label: "Запись" },
];

export function Navbar({ brandName, phone, ctaLabel }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-3 z-40 px-4 md:px-6">
      <div className="mx-auto max-w-[1280px] rounded-2xl border border-white/10 bg-[#111113]/85 backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
        <div className="flex h-14 items-center justify-between px-4 md:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#FAFAFA] transition-opacity duration-150 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EA580C] text-white">
              <Wrench className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span className="text-[16px] font-semibold tracking-tight">
              {brandName}
            </span>
          </Link>

          <nav
            aria-label="Основная навигация"
            className="hidden items-center gap-7 lg:flex"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13px] font-medium text-[#A1A1AA] transition-colors duration-150 hover:text-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-4 md:flex">
            <a
              href={`tel:${phone.replace(/[^\d+]/g, "")}`}
              className="flex items-center gap-2 font-mono text-[13px] text-[#A1A1AA] tabular-nums transition-colors duration-150 hover:text-[#FAFAFA]"
            >
              <Phone className="h-3.5 w-3.5 text-[#EA580C]" strokeWidth={1.5} />
              <span>{phone}</span>
            </a>
            <a
              href="#booking"
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#FAFAFA] px-4 text-[13px] font-medium text-[#09090B] transition-[background-color,transform] duration-150 hover:bg-[#E4E4E7] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
            >
              {ctaLabel}
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#18181B] text-[#FAFAFA] transition-colors duration-150 hover:border-white/20 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
            ) : (
              <Menu className="h-[18px] w-[18px]" strokeWidth={1.5} />
            )}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-white/10 md:hidden"
            >
              <nav
                aria-label="Мобильная навигация"
                className="flex flex-col gap-1 px-4 py-3"
              >
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex h-11 items-center rounded-lg px-3 text-[14px] font-medium text-[#E4E4E7] transition-colors duration-150 hover:bg-white/[0.06]"
                  >
                    {item.label}
                  </a>
                ))}
                <a
                  href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                  className="mt-1 flex h-11 items-center gap-2 px-3 font-mono text-[13px] text-[#A1A1AA] tabular-nums"
                >
                  <Phone className="h-4 w-4 text-[#EA580C]" strokeWidth={1.5} />
                  <span>{phone}</span>
                </a>
                <a
                  href="#booking"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex h-11 items-center justify-center rounded-lg bg-[#FAFAFA] px-4 text-[14px] font-medium text-[#09090B]"
                >
                  {ctaLabel}
                </a>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
