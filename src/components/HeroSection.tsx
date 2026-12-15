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

interface HeroSectionProps {
  content: SiteContent;
  onOpenAssistant: () => void;
  isTelegram?: boolean;
}

export function HeroSection({
  content,
  onOpenAssistant,
  isTelegram = false,
}: HeroSectionProps) {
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
      className={`relative overflow-hidden border-b border-[#F7FCF6]/12 bg-[#111B13] ${
        isTelegram
          ? "pt-6 pb-10 sm:pt-14 sm:pb-16"
          : "pt-10 pb-12 sm:pt-16 sm:pb-16 md:pt-24 md:pb-24"
      }`}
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
          className="absolute inset-0 bg-gradient-to-r from-[#111B13]/92 via-[#111B13]/58 to-[#111B13]/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#111B13]/85 via-transparent to-[#111B13]/35"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-3.5 sm:px-4 md:px-8">
        <div className="max-w-[44rem]">
          <p
            data-hero-item
            className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#C8C4BA] sm:text-[11px] sm:tracking-[0.22em]"
          >
            {content.heroEyebrow}
          </p>

          <h1
            data-hero-item
            className="mt-3.5 break-words font-serif text-[clamp(24px,7.2vw,60px)] leading-[1.08] font-normal uppercase tracking-[0.02em] text-[#F7FCF6] [overflow-wrap:anywhere] sm:mt-5 sm:tracking-[0.06em]"
          >
            {content.heroTitle}
          </h1>

          <p
            data-hero-item
            className="mt-3.5 max-w-[36rem] text-[13.5px] leading-[1.6] text-[#C8C4BA] sm:mt-5 sm:text-[15px] md:text-[16px]"
          >
            {content.heroSubtitle}
          </p>

          <div
            data-hero-item
            className="mt-6 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-3"
          >
            <a
              href="#booking"
              className="group inline-flex h-11 items-center justify-center gap-2.5 rounded-[2px] border border-[#B08C8C] bg-[#3E1012]/95 px-5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F7FCF6] transition-colors duration-150 hover:bg-[#4D1D1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08C8C] sm:px-6 sm:tracking-[0.16em]"
            >
              <span>{content.heroCta}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.5}
              />
            </a>

            <a
              href="#services"
              className="inline-flex h-11 items-center justify-center rounded-[2px] border border-[#F7FCF6]/40 bg-[#111B13]/40 px-5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F7FCF6] backdrop-blur-sm transition-colors duration-150 hover:bg-[#F7FCF6]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08C8C] sm:px-6 sm:tracking-[0.16em]"
            >
              {content.heroSecondaryCta}
            </a>
          </div>

          <div
            data-hero-item
            className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-7"
          >
            <div className="flex items-center gap-2 text-[12px] text-[#C8C4BA]">
              <ShieldCheck
                className="h-4 w-4 text-[#B08C8C]"
                strokeWidth={1.5}
              />
              <span>
                Гарантия{" "}
                <span className="font-mono text-[#F7FCF6] tabular-nums">
                  {content.warrantyMonths} мес.
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-2 text-[12px] font-medium text-[#F7FCF6] transition-colors duration-150 hover:text-[#C8C4BA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B08C8C]"
            >
              <MessageSquare
                className="h-4 w-4 text-[#B08C8C]"
                strokeWidth={1.5}
              />
              <span className="underline decoration-[#877E6F] underline-offset-4">
                Узнать стоимость у ИИ-мастера
              </span>
            </button>
          </div>
        </div>

        <div
          data-hero-item
          className="mt-8 flex flex-col justify-between gap-4 border-t border-[#F7FCF6]/15 pt-5 sm:mt-14 sm:pt-6 md:flex-row md:items-center"
        >
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3 sm:divide-x sm:divide-[#F7FCF6]/15">
            <div className="sm:pr-6">
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#877E6F]">
                Компьютерная диагностика
              </div>
              <div className="mt-1.5 font-mono text-[15px] font-medium text-[#F7FCF6] tabular-nums">
                от 180 000 сум
              </div>
            </div>
            <div className="sm:px-6">
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#877E6F]">
                Оснащение постов
              </div>
              <div className="mt-1.5 font-mono text-[15px] font-medium text-[#F7FCF6] tabular-nums">
                6 подъёмников · 3D стенд
              </div>
            </div>
            <div className="sm:pl-6">
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#877E6F]">
                Гарантия по договору
              </div>
              <div className="mt-1.5 font-mono text-[15px] font-medium text-[#F7FCF6] tabular-nums">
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
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-[2px] border border-[#F7FCF6]/25 bg-[#111B13]/75 text-[#F7FCF6] backdrop-blur-sm transition-colors duration-150 hover:border-[#877E6F]"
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
