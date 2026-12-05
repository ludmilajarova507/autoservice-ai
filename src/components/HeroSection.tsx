"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  ArrowRight,
  MessageSquare,
  Pause,
  Play,
  ShieldCheck,
} from "lucide-react";
import type { SiteContent } from "@/lib/default-content";
import { GridBackdrop } from "./ui/GridBackdrop";

interface HeroSectionProps {
  content: SiteContent;
  onOpenAssistant: () => void;
}

export function HeroSection({ content, onOpenAssistant }: HeroSectionProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    const video = videoRef.current;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (video) {
      video.defaultMuted = true;
      video.muted = true;
      video.playsInline = true;

      const playPromise = video.play();
      if (playPromise) {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    }

    if (!root || prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-item]", {
        y: 18,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, root);

    return () => ctx.revert();
  }, []);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.muted = true;
      void video.play();
    } else {
      video.pause();
    }
  }

  return (
    <section
      ref={rootRef}
      data-enter
      className="relative overflow-hidden border-b border-white/10 bg-[#09090B] pt-14 pb-16 md:pt-20 md:pb-24"
    >
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <video
          ref={videoRef}
          src="/videos/hero-bg.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/images/hero-poster.jpg"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          aria-hidden="true"
          className="h-full w-full object-cover opacity-85"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#09090B]/90 via-[#09090B]/50 to-[#09090B]/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/30"
        />
      </div>

      <GridBackdrop />

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 md:px-6">
        <div className="max-w-[44rem]">
          <div
            data-hero-item
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#111113]/80 px-3.5 py-1.5 text-[13px] text-[#E4E4E7] backdrop-blur-md"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#EA580C]"
            />
            <span>{content.heroEyebrow}</span>
          </div>

          <h1
            data-hero-item
            className="mt-6 text-[36px] leading-[1.05] font-medium tracking-[-0.025em] text-[#FAFAFA] md:text-[58px]"
          >
            {content.heroTitle}
          </h1>

          <p
            data-hero-item
            className="mt-5 max-w-[36rem] text-[16px] leading-[1.6] text-[#D4D4D8] md:text-[18px]"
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
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/15 bg-[#111113]/80 px-6 text-[14px] font-medium text-[#FAFAFA] backdrop-blur-md transition-[border-color,background-color,transform] duration-150 hover:border-white/30 hover:bg-[#18181B] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
            >
              {content.heroSecondaryCta}
            </a>
          </div>

          <div
            data-hero-item
            className="mt-6 flex flex-wrap items-center gap-6"
          >
            <div className="flex items-center gap-2 text-[13px] text-[#D4D4D8]">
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
              className="inline-flex items-center gap-2 text-[13px] font-medium text-[#E4E4E7] transition-colors duration-150 hover:text-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]"
            >
              <MessageSquare
                className="h-4 w-4 text-[#EA580C]"
                strokeWidth={1.5}
              />
              <span className="underline decoration-white/25 underline-offset-4">
                Узнать стоимость у ИИ-мастера
              </span>
            </button>
          </div>
        </div>

        <div
          data-hero-item
          className="mt-12 flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div className="grid flex-1 grid-cols-1 divide-y divide-white/10 rounded-2xl border border-white/12 bg-[#111113]/80 backdrop-blur-xl sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="px-5 py-4">
              <div className="text-[12px] text-[#A1A1AA]">
                Компьютерная диагностика
              </div>
              <div className="mt-1 font-mono text-[16px] font-medium text-[#FAFAFA] tabular-nums">
                от 180 000 сум
              </div>
            </div>
            <div className="px-5 py-4">
              <div className="text-[12px] text-[#A1A1AA]">
                Мощность техцентра
              </div>
              <div className="mt-1 font-mono text-[16px] font-medium text-[#FAFAFA] tabular-nums">
                6 подъёмников · 3D стенд
              </div>
            </div>
            <div className="px-5 py-4">
              <div className="text-[12px] text-[#A1A1AA]">
                Гарантия по договору
              </div>
              <div className="mt-1 font-mono text-[16px] font-medium text-[#F97316] tabular-nums">
                {content.warrantyMonths} месяцев
              </div>
            </div>
          </div>

          <button
            type="button"
            data-testid="hero-video-toggle"
            onClick={togglePlayback}
            aria-label={
              isPlaying
                ? "Поставить фоновое видео на паузу"
                : "Воспроизвести фоновое видео"
            }
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-xl border border-white/15 bg-[#111113]/85 text-[#E4E4E7] backdrop-blur-md transition-colors duration-150 hover:border-white/30 hover:text-[#FAFAFA]"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Play className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
