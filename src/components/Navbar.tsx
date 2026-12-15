"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Phone, Shield, X } from "lucide-react";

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
  { href: "#booking", label: "Контакты" },
];

export function Navbar({ brandName, phone, ctaLabel }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#F7FCF6]/10 bg-[#111B13]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 md:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 text-[#F7FCF6] transition-opacity duration-150 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B08C8C]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#877E6F] text-[#C8C4BA]">
            <Shield className="h-4 w-4" strokeWidth={1.35} />
          </span>
          <span className="flex flex-col">
            <span className="font-serif text-[17px] leading-none font-normal uppercase tracking-[0.14em] text-[#F7FCF6]">
              {brandName}
            </span>
            <span className="mt-1 text-[9px] leading-none uppercase tracking-[0.22em] text-[#877E6F]">
              Ташкент · Автотехцентр
            </span>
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
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C8C4BA] transition-colors duration-150 hover:text-[#F7FCF6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B08C8C]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <a
            href={`tel:${phone.replace(/[^\d+]/g, "")}`}
            className="flex items-center gap-2 font-mono text-[12px] text-[#C8C4BA] tabular-nums transition-colors duration-150 hover:text-[#F7FCF6]"
          >
            <Phone className="h-3.5 w-3.5 text-[#877E6F]" strokeWidth={1.5} />
            <span>{phone}</span>
          </a>
          <a
            href="#booking"
            className="inline-flex h-9 items-center justify-center rounded-[2px] border border-[#B08C8C] bg-[#3E1012] px-5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F7FCF6] transition-colors duration-150 hover:bg-[#4D1D1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08C8C]"
          >
            {ctaLabel}
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#F7FCF6]/20 bg-[#141E16] text-[#F7FCF6] transition-colors duration-150 hover:border-[#877E6F] md:hidden"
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
            className="overflow-hidden border-t border-[#F7FCF6]/10 bg-[#111B13] md:hidden"
          >
            <nav
              aria-label="Мобильная навигация"
              className="flex flex-col gap-1 px-4 py-4"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-11 items-center rounded-[2px] px-3 text-[12px] font-medium uppercase tracking-[0.16em] text-[#C8C4BA] transition-colors duration-150 hover:bg-[#1C281F] hover:text-[#F7FCF6]"
                >
                  {item.label}
                </a>
              ))}
              <a
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                className="mt-1 flex h-11 items-center gap-2 px-3 font-mono text-[13px] text-[#C8C4BA] tabular-nums"
              >
                <Phone className="h-4 w-4 text-[#877E6F]" strokeWidth={1.5} />
                <span>{phone}</span>
              </a>
              <a
                href="#booking"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex h-11 items-center justify-center rounded-[2px] border border-[#B08C8C] bg-[#3E1012] px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F7FCF6]"
              >
                {ctaLabel}
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
