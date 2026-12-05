"use client";

import Image from "next/image";
import { Check, MessageSquare, Shield, Smartphone } from "lucide-react";
import type { SiteContent } from "@/lib/default-content";
import { SpotlightCard } from "./ui/SpotlightCard";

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
      className="border-b border-white/10 bg-[#09090B] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 md:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[12px] text-[#EA580C]">
              [01] Стандарты сервиса
            </p>
            <h2 className="mt-2 text-[28px] leading-[1.12] font-medium tracking-[-0.02em] text-[#FAFAFA] md:text-[38px]">
              Прозрачный регламент и точное оборудование
            </h2>
          </div>
          <p className="max-w-[28rem] text-[14px] leading-[1.6] text-[#A1A1AA]">
            Фиксируем каждую операцию в заказ-наряде в сумах и показываем
            результат проверки до замены деталей.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <SpotlightCard className="p-6 lg:col-span-7">
            <div className="flex h-full flex-col justify-between gap-6">
              <div>
                <h3 className="text-[20px] font-medium text-[#FAFAFA]">
                  Дилерская диагностика и инструментальный контроль
                </h3>
                <p className="mt-2 max-w-[34rem] text-[14px] leading-[1.6] text-[#A1A1AA]">
                  Оптический 3D-стенд развал-схождения, динамометрический
                  инструмент и проверка электронных систем под реальной нагрузкой.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    "OBD-II / CAN-шина",
                    "3D развал-схождение",
                    "Замер компрессии",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-white/10 bg-[#18181B] px-3 py-1 font-mono text-[12px] text-[#D4D4D8]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-[#18181B]">
                <Image
                  src="/images/diagnostic-bench.jpg"
                  alt="Ступичный узел, вентилируемый тормозной диск и динамометрический ключ на верстаке"
                  fill
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                />
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-6 lg:col-span-5">
            <div className="flex h-full flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-[20px] font-medium text-[#FAFAFA]">
                    Фиксированная смета в сумах
                  </h3>
                  <Shield className="h-4 w-4 text-[#EA580C]" strokeWidth={1.5} />
                </div>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#A1A1AA]">
                  Согласовываем точную стоимость в узбекских сумах до начала
                  ремонта. Оплата картой Uzcard, Humo, Visa или наличными.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#09090B] p-4">
                <div className="flex items-center justify-between border-b border-white/8 pb-2.5 text-[12px] text-[#71717A]">
                  <span>Пример заказ-наряда</span>
                  <span className="font-mono tabular-nums">UZS</span>
                </div>
                <div className="mt-3 space-y-2.5 text-[13px]">
                  <div className="flex items-center justify-between text-[#D4D4D8]">
                    <span>Компьютерная диагностика</span>
                    <span className="font-mono tabular-nums">180 000 сум</span>
                  </div>
                  <div className="flex items-center justify-between text-[#D4D4D8]">
                    <span>Замена масла и фильтров</span>
                    <span className="font-mono tabular-nums">260 000 сум</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/8 pt-2.5 font-medium text-[#FAFAFA]">
                    <span>Итого согласовано</span>
                    <span className="font-mono text-[#EA580C] tabular-nums">
                      440 000 сум
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-6 lg:col-span-5">
            <div className="flex h-full flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-[20px] font-medium text-[#FAFAFA]">
                    Быстрые ответы и фотоотчёт
                  </h3>
                  <Smartphone
                    className="h-4 w-4 text-[#EA580C]"
                    strokeWidth={1.5}
                  />
                </div>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#A1A1AA]">
                  ИИ-ассистент на базе знаний мастеров отвечает по ценам в
                  сумах круглосуточно, а мастер присылает фото узлов в Telegram.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#09090B] p-4">
                <div className="flex items-center gap-2 text-[12px] text-[#16A34A]">
                  <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Заявка #2408 передана на пост приёмки</span>
                </div>
                <button
                  type="button"
                  onClick={onOpenAssistant}
                  className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#18181B] px-4 text-[13px] font-medium text-[#FAFAFA] transition-colors duration-150 hover:border-[#EA580C]/60 hover:bg-[#1F1F23]"
                >
                  <MessageSquare
                    className="h-4 w-4 text-[#EA580C]"
                    strokeWidth={1.5}
                  />
                  <span>Открыть чат с ассистентом</span>
                </button>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-6 lg:col-span-7">
            <div className="flex h-full flex-col justify-between gap-6">
              <div>
                <h3 className="text-[20px] font-medium text-[#FAFAFA]">
                  Подтверждённая история обслуживания
                </h3>
                <p className="mt-2 max-w-[34rem] text-[14px] leading-[1.6] text-[#A1A1AA]">
                  Сохраняем регламент проведённых работ и пробег по каждому
                  автомобилю, выдаём снятые детали и гарантию по договору.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#09090B] p-4">
                  <div className="font-mono text-[26px] font-medium text-[#FAFAFA] tabular-nums">
                    {content.yearsExperience} лет
                  </div>
                  <div className="mt-1 text-[13px] text-[#71717A]">
                    опыт профильных мастеров
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#09090B] p-4">
                  <div className="font-mono text-[26px] font-medium text-[#FAFAFA] tabular-nums">
                    {Number(content.carsServiced || 0)
                      .toLocaleString("ru-RU")
                      .replace(/\u00a0/g, " ")}
                  </div>
                  <div className="mt-1 text-[13px] text-[#71717A]">
                    обслуженных автомобилей
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#09090B] p-4">
                  <div className="font-mono text-[26px] font-medium text-[#EA580C] tabular-nums">
                    {content.warrantyMonths} мес.
                  </div>
                  <div className="mt-1 text-[13px] text-[#71717A]">
                    гарантия на работы
                  </div>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
