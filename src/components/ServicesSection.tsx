"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Clock } from "lucide-react";
import {
  formatUzs,
  SERVICE_CATEGORIES,
  type ServiceItem,
} from "@/lib/default-content";
import { AnimatedTabs } from "./ui/AnimatedTabs";
import { SpotlightCard } from "./ui/SpotlightCard";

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
    const ordered: string[] = SERVICE_CATEGORIES.filter(
      (cat) => cat === "Все" || present.has(cat)
    );
    for (const cat of present) {
      if (!ordered.includes(cat)) {
        ordered.push(cat);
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
      className="border-b border-white/10 bg-[#09090B] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 md:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[12px] text-[#EA580C]">
              [02] Прайс-лист
            </p>
            <h2 className="mt-2 text-[28px] leading-[1.12] font-medium tracking-[-0.02em] text-[#FAFAFA] md:text-[38px]">
              Услуги и базовые цены в сумах
            </h2>
          </div>
          <p className="max-w-[28rem] text-[14px] leading-[1.6] text-[#A1A1AA]">
            Окончательная стоимость рассчитывается в сумах по регламентным
            нормо-часам до начала ремонта.
          </p>
        </div>

        <div className="mt-8">
          <AnimatedTabs
            items={categories}
            activeItem={activeCategory}
            onChange={setActiveCategory}
            layoutId="serviceCategoryPill"
            ariaLabel="Фильтр услуг по категориям"
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredServices.map((service) => (
            <motion.div
              key={service.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <SpotlightCard className="h-full p-6 hover:-translate-y-0.5">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2 text-[12px] font-medium text-[#A1A1AA]">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#EA580C]"
                        />
                        <span>{service.category}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#18181B] px-2.5 py-1 font-mono text-[12px] text-[#A1A1AA] tabular-nums">
                        <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>{service.duration}</span>
                      </span>
                    </div>

                    <h3 className="mt-4 text-[19px] font-medium text-[#FAFAFA]">
                      {service.title}
                    </h3>

                    <p className="mt-2 text-[14px] leading-[1.6] text-[#A1A1AA]">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                    <div>
                      <span className="block text-[11px] text-[#71717A]">
                        Стоимость работы
                      </span>
                      <span className="font-mono text-[18px] font-medium text-[#FAFAFA] tabular-nums">
                        от {formatUzs(service.priceFrom)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.06] px-4 text-[13px] font-medium text-[#FAFAFA] transition-[background-color,color,transform] duration-150 hover:bg-[#FAFAFA] hover:text-[#09090B] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
                    >
                      <span>Выбрать</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
