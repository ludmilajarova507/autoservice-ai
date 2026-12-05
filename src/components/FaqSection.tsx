"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, MessageSquare } from "lucide-react";
import type { QaItem } from "@/lib/default-content";
import { SpotlightCard } from "./ui/SpotlightCard";

interface FaqSectionProps {
  items: QaItem[];
  onOpenAssistant: () => void;
}

export function FaqSection({ items, onOpenAssistant }: FaqSectionProps) {
  const visibleItems = items.slice(0, 6);
  const [openId, setOpenId] = useState<number | null>(
    visibleItems[0]?.id ?? null
  );

  return (
    <section
      id="faq"
      className="border-b border-white/10 bg-[#09090B] py-16 md:py-24"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-4 md:px-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-[12px] text-[#EA580C]">
            [04] База знаний
          </p>
          <h2 className="mt-2 text-[28px] leading-[1.12] font-medium tracking-[-0.02em] text-[#FAFAFA] md:text-[36px]">
            Частые вопросы клиентов
          </h2>
          <p className="mt-3 text-[14px] leading-[1.6] text-[#A1A1AA]">
            Проверенные ответы мастеров по ценам в сумах, гарантии и условиям
            приёмки.
          </p>

          <SpotlightCard className="mt-6 p-5">
            <h3 className="text-[16px] font-medium text-[#FAFAFA]">
              Не нашли ответ на свой вопрос
            </h3>
            <p className="mt-1.5 text-[13px] leading-[1.6] text-[#A1A1AA]">
              Спросите встроенного ИИ-мастера справа внизу: он проверит базу
              знаний или рассчитает ориентир по вашей задаче.
            </p>
            <button
              type="button"
              onClick={onOpenAssistant}
              className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#FAFAFA] px-4 text-[13px] font-medium text-[#09090B] transition-[background-color,transform] duration-150 hover:bg-[#E4E4E7] active:scale-[0.985]"
            >
              <MessageSquare className="h-4 w-4 text-[#EA580C]" strokeWidth={1.5} />
              <span>Задать вопрос ассистенту</span>
            </button>
          </SpotlightCard>
        </div>

        <div className="space-y-3 lg:col-span-8">
          {visibleItems.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#111113] transition-colors duration-150 hover:border-white/20"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#EA580C]"
                >
                  <span className="text-[16px] font-medium text-[#FAFAFA]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#A1A1AA] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#EA580C]" : ""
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
                      <div className="border-t border-white/8 px-6 pt-4 pb-5 text-[14px] leading-[1.65] text-[#A1A1AA]">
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
  );
}
