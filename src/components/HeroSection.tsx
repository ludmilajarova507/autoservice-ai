"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ArrowRight, MessageSquare, ShieldCheck } from "lucide-react";
import type { SiteContent } from "@/lib/default-content";
import { GridBackdrop } from "./ui/GridBackdrop";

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
        y: 18,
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
      className="relative overflow-hidden border-b border-white/10 bg-[#09090B] pt-10 pb-16 md:pt-16 md:pb-24"
    >
      <GridBackdrop />

      <div className="relative z-10 mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-4 md:px-6 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <div
            data-hero-item
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[13px] text-[#D4D4D8]"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#EA580C]"
            />
            <span>{content.heroEyebrow}</span>
          </div>

          <h1
            data-hero-item
            className="mt-5 text-[36px] leading-[1.06] font-medium tracking-[-0.025em] text-[#FAFAFA] md:text-[54px]"
          >
            {content.heroTitle}
          </h1>

          <p
            data-hero-item
            className="mt-5 max-w-[34rem] text-[16px] leading-[1.6] text-[#A1A1AA] md:text-[17px]"
          >
            {content.heroSubtitle}
          </p>

          <div
            data-hero-item
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <a
              href="#booking"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#FAFAFA] px-6 text-[14px] font-medium text-[#09090B] transition-[background-color,transform] duration-150 hover:bg-[#E4E4E7] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
            >
              <span>{content.heroCta}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.5}
              />
            </a>

            <a
              href="#services"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/15 bg-[#111113] px-6 text-[14px] font-medium text-[#FAFAFA] transition-[border-color,background-color,transform] duration-150 hover:border-white/25 hover:bg-[#18181B] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
            >
              {content.heroSecondaryCta}
            </a>
          </div>

          <div
            data-hero-item
            className="mt-6 flex flex-wrap items-center gap-6 border-t border-white/10 pt-6"
          >
            <div className="flex items-center gap-2 text-[13px] text-[#A1A1AA]">
              <ShieldCheck
                className="h-4 w-4 text-[#EA580C]"
                strokeWidth={1.5}
              />
              <span>
                Гарантия{" "}
                <span className="font-mono text-[#FAFAFA] tabular-nums">
                  {content.warrantyMonths} мес.
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-2 text-[13px] font-medium text-[#D4D4D8] transition-colors duration-150 hover:text-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]"
            >
              <MessageSquare
                className="h-4 w-4 text-[#EA580C]"
                strokeWidth={1.5}
              />
              <span className="underline decoration-white/20 underline-offset-4">
                Узнать стоимость у ИИ-мастера
              </span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-white/12 bg-[#111113] p-2 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#18181B]">
              <Image
                data-hero-media
                src="/images/hero-bay.jpg"
                alt="Ремонтный бокс техцентра Апекс Сервис с гидравлическим подъёмником"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 ease-out hover:scale-[1.02]"
              />
            </div>

            <div className="mt-2 grid grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/8 bg-[#09090B] px-2 py-3">
              <div className="px-3">
                <div className="text-[11px] text-[#71717A]">Диагностика</div>
                <div className="mt-0.5 font-mono text-[13px] font-medium text-[#FAFAFA] tabular-nums md:text-[14px]">
                  от 180 000 сум
                </div>
              </div>
              <div className="px-3">
                <div className="text-[11px] text-[#71717A]">Посты приёмки</div>
                <div className="mt-0.5 font-mono text-[13px] font-medium text-[#FAFAFA] tabular-nums md:text-[14px]">
                  6 подъёмников
                </div>
              </div>
              <div className="px-3">
                <div className="text-[11px] text-[#71717A]">Срок гарантии</div>
                <div className="mt-0.5 font-mono text-[13px] font-medium text-[#EA580C] tabular-nums md:text-[14px]">
                  {content.warrantyMonths} месяцев
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
