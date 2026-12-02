"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Clock } from "lucide-react";
import {
  formatUzs,
  SERVICE_CATEGORIES,
  type ServiceItem,
} from "@/lib/default-content";

interface ServicesSectionProps {
  services: ServiceItem[];
  onSelectService: (serviceTitle: string) => void;
}

export function ServicesSection({
  services,
  onSelectService,
}: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>("Все");

  const categories = useMemo(() => {
    const present = new Set(services.map((s) => s.category));
    const ordered = SERVICE_CATEGORIES.filter(
      (cat) => cat === "Все" || present.has(cat)
    );
    for (const cat of present) {
      if (!ordered.includes(cat as (typeof SERVICE_CATEGORIES)[number])) {
        ordered.push(cat as (typeof SERVICE_CATEGORIES)[number]);
      }
    }
    return ordered;
  }, [services]);

  const filteredServices = useMemo(() => {
    if (activeCategory === "Все") return services;
    return services.filter((s) => s.category === activeCategory);
  }, [services, activeCategory]);

  return (
    <section
      id="services"
      className="border-b border-[#1F1B16]/10 bg-[#F7F4EE] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[13px] text-[#7B7266]">
              [01] Прайс-лист
            </p>
            <h2 className="mt-2 text-[28px] leading-[1.15] font-medium tracking-[-0.015em] text-[#1F1B16] md:text-[36px]">
              Услуги и базовые цены в сумах
            </h2>
          </div>
          <p className="max-w-[28rem] text-[15px] leading-[1.55] text-[#5E554A]">
            Итоговая стоимость фиксируется в заказ-наряде после диагностики на
            подъёмнике и не меняется в процессе ремонта.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Фильтр услуг по категориям"
          className="mt-8 flex flex-wrap gap-2"
        >
          {categories.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(category)}
                className={`relative inline-flex h-10 items-center rounded-lg px-4 text-[14px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C] ${
                  isSelected
                    ? "text-[#FDFBF7]"
                    : "border border-[#1F1B16]/10 bg-[#FDFBF7] text-[#5E554A] hover:text-[#1F1B16]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="serviceCategoryPill"
                    transition={{
                      duration: 0.24,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="absolute inset-0 rounded-lg bg-[#1F1B16]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredServices.map((service) => (
            <motion.article
              key={service.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="group flex flex-col justify-between rounded-xl border border-[#1F1B16]/10 bg-[#FDFBF7] p-6 transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-[#1F1B16]/20 hover:shadow-[0_8px_24px_rgba(31,27,22,0.05)]"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#7B7266]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#C2410C]"
                    />
                    <span>{service.category}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[13px] text-[#7B7266] tabular-nums">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>{service.duration}</span>
                  </span>
                </div>

                <h3 className="mt-3 text-[19px] font-medium text-[#1F1B16]">
                  {service.title}
                </h3>

                <p className="mt-2 text-[14px] leading-[1.6] text-[#5E554A]">
                  {service.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#1F1B16]/8 pt-4">
                <div>
                  <span className="block text-[12px] text-[#7B7266]">
                    Стоимость работы
                  </span>
                  <span className="font-mono text-[18px] font-medium text-[#1F1B16] tabular-nums">
                    от {formatUzs(service.priceFrom)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectService(service.title)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#1F1B16]/15 bg-[#EFE9DF] px-4 text-[13px] font-medium text-[#1F1B16] transition-[background-color,transform] duration-150 hover:bg-[#E7DFD2] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
                >
                  <span>Выбрать для записи</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
