"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, MessageSquare } from "lucide-react";
import type { QaItem } from "@/lib/default-content";

interface FaqSectionProps {
  items: QaItem[];
  onOpenAssistant: () => void;
}

const CLIENT_REVIEWS = [
  {
    quote:
      "Точную смету в сумах согласовали до поднятия машины. После замены цепи ГРМ двигатель работает ровно и тихо.",
    author: "Рустам А. · Chevrolet Malibu 2",
  },
  {
    quote:
      "Прислали фотографии изношенных сайлентблоков прямо в Telegram до замены. Ни одного лишнего пункта в заказе.",
    author: "Азиз М. · Kia K5",
  },
  {
    quote:
      "Быстро нашли утечку тока и откалибровали 3D развал-схождение. Удобно, что на работы оформили официальную гарантию.",
    author: "Тимур Д. · Toyota Camry",
  },
];

export function FaqSection({ items, onOpenAssistant }: FaqSectionProps) {
  const visibleItems = items.slice(0, 6);
  const [openId, setOpenId] = useState<number | null>(
    visibleItems[0]?.id ?? null
  );

  return (
    <>
      <section
        aria-label="Отзывы клиентов"
        className="bg-[#3E1012] py-12 text-[#F7FCF6] sm:py-14 md:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-3.5 sm:px-4 md:px-8">
          <div className="text-center">
            <h2 className="break-words font-serif text-[clamp(22px,6vw,34px)] font-normal uppercase tracking-[0.05em] text-[#F7FCF6] sm:tracking-[0.09em]">
              Отзывы владельцев
            </h2>
            <p
              aria-hidden="true"
              className="mt-2 font-serif text-[28px] leading-none text-[#B08C8C]"
            >
              &ldquo;
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 divide-y divide-[#F7FCF6]/15 md:grid-cols-3 md:divide-x md:divide-y-0">
            {CLIENT_REVIEWS.map((review) => (
              <blockquote
                key={review.author}
                className="px-2 py-6 text-center md:px-8 md:py-2"
              >
                <p className="font-serif text-[18px] leading-[1.55] italic text-[#F7FCF6]">
                  &laquo;{review.quote}&raquo;
                </p>
                <footer className="mt-4 text-[10px] font-medium uppercase tracking-[0.18em] text-[#C8C4BA]">
                  — {review.author}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section
        id="faq"
        className="border-b border-[#D9D3C5] bg-[#EEE7DD] py-12 text-[#373026] sm:py-16 md:py-24"
      >
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-3.5 sm:gap-10 sm:px-4 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#877E6F] sm:text-[11px] sm:tracking-[0.2em]">
              База знаний
            </p>
            <h2 className="mt-2 break-words font-serif text-[clamp(22px,6vw,36px)] leading-[1.12] font-normal uppercase tracking-[0.04em] text-[#373026] sm:tracking-[0.07em]">
              Частые вопросы
            </h2>
            <div className="my-4 h-px w-8 bg-[#877E6F]" />
            <p className="text-[13px] leading-[1.65] text-[#6E6659]">
              Проверенные ответы мастеров по ценам в сумах, гарантии и условиям
              приёмки.
            </p>

            <div className="mt-6 rounded-[2px] border border-[#D9D3C5] bg-[#EDE6DC] p-5">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#373026]">
                Индивидуальный расчёт
              </h3>
              <p className="mt-2 text-[13px] leading-[1.6] text-[#6E6659]">
                Спросите встроенного ИИ-мастера справа внизу: он проверит базу
                знаний или подскажет ориентир в сумах по вашей модели авто.
              </p>
              <button
                type="button"
                onClick={onOpenAssistant}
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[2px] bg-[#3E1012] px-4 text-[11px] font-medium uppercase tracking-[0.15em] text-[#F7FCF6] transition-colors duration-150 hover:bg-[#4D1D1F]"
              >
                <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Задать вопрос ассистенту</span>
              </button>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {visibleItems.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-[2px] border border-[#D9D3C5] bg-[#EDE6DC] transition-colors duration-150 hover:border-[#877E6F]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#3E1012]"
                  >
                    <span className="text-[14px] font-semibold text-[#373026]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#877E6F] transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#3E1012]" : ""
                      }`}
                      strokeWidth={1.5}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#D9D3C5] bg-[#F4EFE7] px-6 pt-4 pb-5 text-[13px] leading-[1.65] text-[#6E6659]">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
