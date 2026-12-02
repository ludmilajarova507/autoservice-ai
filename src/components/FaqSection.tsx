"use client";

import { MessageSquare } from "lucide-react";
import type { QaItem } from "@/lib/default-content";

interface FaqSectionProps {
  items: QaItem[];
  onOpenAssistant: () => void;
}

export function FaqSection({ items, onOpenAssistant }: FaqSectionProps) {
  const visibleItems = items.slice(0, 6);

  return (
    <section
      id="faq"
      className="border-b border-[#1F1B16]/10 bg-[#F7F4EE] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[13px] text-[#7B7266]">
              [03] База знаний
            </p>
            <h2 className="mt-2 text-[28px] leading-[1.15] font-medium tracking-[-0.015em] text-[#1F1B16] md:text-[36px]">
              Частые вопросы клиентов
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenAssistant}
            className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-lg border border-[#1F1B16]/15 bg-[#FDFBF7] px-5 text-[14px] font-medium text-[#1F1B16] transition-[background-color,transform] duration-150 hover:bg-[#EFE9DF] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
          >
            <MessageSquare
              className="h-4 w-4 text-[#C2410C]"
              strokeWidth={1.5}
            />
            <span>Задать вопрос ассистенту</span>
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-[#1F1B16]/10 bg-[#FDFBF7] p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[12px] text-[#7B7266]">
                  {item.source === "admin"
                    ? "Ответ мастера"
                    : "Проверено ИИ и базой"}
                </span>
              </div>
              <h3 className="mt-2.5 text-[17px] font-medium text-[#1F1B16]">
                {item.question}
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#5E554A]">
                {item.answer}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
