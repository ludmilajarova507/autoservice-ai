"use client";

import Image from "next/image";
import { MessageSquare } from "lucide-react";
import type { SiteContent } from "@/lib/default-content";

interface BentoHighlightsProps {
  content: SiteContent;
  onOpenAssistant: () => void;
}

export function BentoHighlights({
  content,
  onOpenAssistant,
}: BentoHighlightsProps) {
  return (
    <section
      id="bento"
      className="border-b border-[#F7FCF6]/10 bg-[#151F17] text-[#F7FCF6]"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 lg:grid-cols-12">
        <div className="relative min-h-[320px] overflow-hidden bg-[#111B13] lg:col-span-6 lg:min-h-[540px]">
          <Image
            src="/images/engine-precision.jpg"
            alt="Точная сборка и инструментальный контроль двигателя"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#151F17]/40"
          />
        </div>

        <div className="flex flex-col justify-center px-4 py-12 sm:px-6 md:px-12 lg:col-span-6 lg:px-14 lg:py-20">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#877E6F] sm:text-[11px] sm:tracking-[0.2em]">
            Мастерство и регламент
          </p>

          <h2 className="mt-3 break-words font-serif text-[clamp(22px,6vw,38px)] leading-[1.12] font-normal uppercase tracking-[0.04em] text-[#F7FCF6] sm:tracking-[0.06em]">
            {content.aboutTitle}
          </h2>

          <p className="mt-4 text-[13.5px] leading-[1.7] text-[#C8C4BA] sm:mt-5 sm:text-[14px]">
            {content.aboutText}
          </p>

          <div className="mt-7 grid grid-cols-3 gap-3 border-y border-[#F7FCF6]/12 py-5 sm:mt-8 sm:gap-4">
            <div>
              <div className="font-serif text-[20px] leading-none text-[#F7FCF6] tabular-nums sm:text-[26px]">
                {content.yearsExperience} лет
              </div>
              <div className="mt-1.5 text-[9px] uppercase tracking-[0.1em] text-[#877E6F] sm:text-[10px] sm:tracking-[0.14em]">
                Опыт мастеров
              </div>
            </div>
            <div>
              <div className="font-serif text-[20px] leading-none text-[#F7FCF6] tabular-nums sm:text-[26px]">
                {Number(content.carsServiced || 0)
                  .toLocaleString("ru-RU")
                  .replace(/\u00a0/g, " ")}
              </div>
              <div className="mt-1.5 text-[9px] uppercase tracking-[0.1em] text-[#877E6F] sm:text-[10px] sm:tracking-[0.14em]">
                Авто в работе
              </div>
            </div>
            <div>
              <div className="font-serif text-[20px] leading-none text-[#F7FCF6] tabular-nums sm:text-[26px]">
                {content.warrantyMonths} мес.
              </div>
              <div className="mt-1.5 text-[9px] uppercase tracking-[0.1em] text-[#877E6F] sm:text-[10px] sm:tracking-[0.14em]">
                Гарантия
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex h-11 items-center gap-2.5 rounded-[2px] border border-[#F7FCF6]/35 px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F7FCF6] transition-colors duration-150 hover:bg-[#F7FCF6]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08C8C]"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#B08C8C]" strokeWidth={1.5} />
              <span>Задать вопрос ИИ-мастеру</span>
            </button>
            <span className="text-[12px] text-[#877E6F]">
              Оплата: Uzcard, Humo, Visa, наличные
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
