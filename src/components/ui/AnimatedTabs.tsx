"use client";

import { motion } from "motion/react";

interface AnimatedTabsProps {
  items: readonly string[];
  activeItem: string;
  onChange: (item: string) => void;
  layoutId?: string;
  ariaLabel?: string;
  variant?: "parchment" | "dark";
}

export function AnimatedTabs({
  items,
  activeItem,
  onChange,
  layoutId = "animatedTabPill",
  ariaLabel = "Фильтр категорий",
  variant = "parchment",
}: AnimatedTabsProps) {
  const isParchment = variant === "parchment";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap gap-1 rounded-[2px] border p-1 ${
        isParchment
          ? "border-[#D9D3C5] bg-[#EDE6DC]"
          : "border-white/10 bg-[#111113]"
      }`}
    >
      {items.map((item) => {
        const isActive = activeItem === item;
        return (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item)}
            className={`relative inline-flex h-9 items-center rounded-[2px] px-3.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E1012] ${
              isActive
                ? isParchment
                  ? "text-[#F7FCF6]"
                  : "text-[#09090B]"
                : isParchment
                  ? "text-[#6E6659] hover:text-[#373026]"
                  : "text-[#A1A1AA] hover:text-[#FAFAFA]"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className={`absolute inset-0 rounded-[2px] ${
                  isParchment ? "bg-[#3E1012]" : "bg-[#FAFAFA]"
                }`}
              />
            )}
            <span className="relative z-10">{item}</span>
          </button>
        );
      })}
    </div>
  );
}
