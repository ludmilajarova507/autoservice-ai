"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowRight, MessageSquare, ShieldCheck } from "lucide-react";
import type { SiteContent } from "@/lib/default-content";

interface HeroSectionProps {
  content: SiteContent;
  onOpenAssistant: () => void;
}

export function HeroSection({ content, onOpenAssistant }: HeroSectionProps) {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-item]", {
        y: 16,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.from("[data-hero-media]", {
        scale: 1.04,
        duration: 1.05,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      data-enter
      className="border-b border-[#1F1B16]/10 bg-[#F7F4EE] py-12 md:py-20"
    >
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 px-6 md:px-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <p
            data-hero-item
            className="text-[14px] font-medium text-[#7B7266]"
          >
            {content.heroEyebrow}
          </p>

          <h1
            data-hero-item
            className="mt-4 text-[36px] leading-[1.08] font-medium tracking-[-0.02em] text-[#1F1B16] md:text-[52px]"
          >
            {content.heroTitle}
          </h1>

          <p
            data-hero-item
            className="mt-5 max-w-[34rem] text-[16px] leading-[1.6] text-[#5E554A] md:text-[18px]"
          >
            {content.heroSubtitle}
          </p>

          <div
            data-hero-item
            className="mt-6 inline-flex items-center gap-2.5 rounded-lg border border-[#1F1B16]/10 bg-[#FDFBF7] px-3.5 py-2 text-[13px] text-[#5E554A]"
          >
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-[#C2410C]"
              strokeWidth={1.5}
            />
            <span>
              Гарантия до{" "}
              <span className="font-mono font-medium text-[#1F1B16] tabular-nums">
                {content.warrantyMonths} мес.
              </span>{" "}
              и диагностика от{" "}
              <span className="font-mono font-medium text-[#1F1B16] tabular-nums">
                180 000 сум
              </span>
            </span>
          </div>

          <div
            data-hero-item
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <a
              href="#booking"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#C2410C] px-6 text-[15px] font-medium text-[#FDFBF7] transition-[background-color,transform] duration-150 hover:bg-[#9A3412] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
            >
              <span>{content.heroCta}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </a>

            <a
              href="#services"
              className="inline-flex h-12 items-center justify-center rounded-lg border border-[#1F1B16]/15 bg-[#EFE9DF] px-6 text-[15px] font-medium text-[#1F1B16] transition-[background-color,border-color,transform] duration-150 hover:border-[#1F1B16]/25 hover:bg-[#E7DFD2] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
            >
              {content.heroSecondaryCta}
            </a>
          </div>

          <div
            data-hero-item
            className="mt-10 grid grid-cols-3 gap-6 border-t border-[#1F1B16]/10 pt-6"
          >
            <div>
              <div className="font-mono text-[24px] font-medium text-[#1F1B16] tabular-nums md:text-[28px]">
                {content.yearsExperience} лет
              </div>
              <div className="mt-1 text-[13px] text-[#7B7266]">
                опыт мастеров
              </div>
            </div>
            <div>
              <div className="font-mono text-[24px] font-medium text-[#1F1B16] tabular-nums md:text-[28px]">
                {Number(content.carsServiced || 0)
                  .toLocaleString("ru-RU")
                  .replace(/\u00a0/g, " ")}
              </div>
              <div className="mt-1 text-[13px] text-[#7B7266]">
                обслуженных авто
              </div>
            </div>
            <div>
              <button
                type="button"
                onClick={onOpenAssistant}
                className="group text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2410C]"
              >
                <div className="flex items-center gap-1.5 font-mono text-[24px] font-medium text-[#C2410C] tabular-nums md:text-[28px]">
                  <MessageSquare className="h-5 w-5" strokeWidth={1.5} />
                  <span>24/7</span>
                </div>
                <div className="mt-1 text-[13px] text-[#5E554A] underline decoration-[#1F1B16]/20 underline-offset-4 group-hover:text-[#1F1B16]">
                  Спросить ИИ-мастера
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#1F1B16]/10 bg-[#EFE9DF]">
            <Image
              data-hero-media
              src="/images/hero-bay.jpg"
              alt="Чистый ремонтный бокс техцентра Апекс Сервис с гидравлическим подъёмником"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-500 ease-out hover:scale-[1.02]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
