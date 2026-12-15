"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Clock } from "lucide-react";
import {
  formatUzs,
  SERVICE_CATEGORIES,
  type ServiceItem,
} from "@/lib/default-content";
import { AnimatedTabs } from "./ui/AnimatedTabs";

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
      className="border-b border-[#D9D3C5] bg-[#EEE7DD] py-12 text-[#373026] sm:py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-3.5 sm:px-4 md:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#D9D3C5] pb-5 sm:pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#877E6F] sm:text-[11px] sm:tracking-[0.2em]">
              Регламентный каталог
            </p>
            <h2 className="mt-2 break-words font-serif text-[clamp(22px,6vw,38px)] leading-[1.12] font-normal uppercase tracking-[0.04em] text-[#373026] sm:tracking-[0.07em]">
              Услуги и прайс-лист
            </h2>
          </div>

          <a
            href="#booking"
            className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#373026] transition-colors hover:text-[#3E1012]"
          >
            <span>Согласовать смету в сумах</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
        </div>

        <div className="mt-7">
          <AnimatedTabs
            items={categories}
            activeItem={activeCategory}
            onChange={setActiveCategory}
            layoutId="serviceCategoryPill"
            ariaLabel="Фильтр услуг по категориям"
            variant="parchment"
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service) => (
            <motion.article
              key={service.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full flex-col justify-between rounded-[2px] border border-[#D9D3C5] bg-[#EDE6DC] p-4 transition-colors duration-150 hover:border-[#877E6F] sm:p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#877E6F]">
                    {service.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#6E6659] tabular-nums">
                    <Clock className="h-3 w-3" strokeWidth={1.5} />
                    <span>{service.duration}</span>
                  </span>
                </div>

                <h3 className="mt-3 text-[14px] leading-[1.4] font-semibold uppercase tracking-[0.04em] text-[#373026]">
                  {service.title}
                </h3>

                <p className="mt-2.5 text-[13px] leading-[1.6] text-[#6E6659]">
                  {service.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#D9D3C5] pt-4">
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-[#877E6F]">
                    Стоимость работ
                  </span>
                  <span className="mt-0.5 block text-[15px] font-semibold text-[#373026] tabular-nums">
                    от {formatUzs(service.priceFrom)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectService(service.title)}
                  className="inline-flex h-9 items-center rounded-[2px] border border-[#373026]/25 px-3.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#373026] transition-colors duration-150 hover:border-[#3E1012] hover:bg-[#3E1012] hover:text-[#F7FCF6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E1012]"
                >
                  Выбрать
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
