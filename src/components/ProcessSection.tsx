"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import {
  WORKSHOP_STAGES,
  type SiteContent,
} from "@/lib/default-content";

gsap.registerPlugin(ScrollTrigger);

interface ProcessSectionProps {
  content: SiteContent;
}

const GALLERY_PHOTOS = [
  {
    src: "/images/hero-bay.jpg",
    caption: "Пост приёмки и подъёмники",
  },
  {
    src: "/images/diagnostic-bench.jpg",
    caption: "Инструментальный контроль узлов",
  },
  {
    src: "/images/engine-precision.jpg",
    caption: "Регламентный ремонт ДВС",
  },
];

export function ProcessSection({ content }: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const stageNodes = gsap.utils.toArray<HTMLElement>("[data-stage-card]");

      stageNodes.forEach((node, idx) => {
        ScrollTrigger.create({
          trigger: node,
          start: "top 62%",
          end: "bottom 38%",
          onEnter: () => setActiveStage(idx),
          onEnterBack: () => setActiveStage(idx),
        });
      });

      gsap.fromTo(
        "[data-process-rail]",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-stages-list]",
            start: "top 70%",
            end: "bottom 55%",
            scrub: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="border-b border-[#D9D3C5] bg-[#EEE7DD] py-12 text-[#373026] sm:py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1280px] space-y-12 px-3.5 sm:space-y-16 sm:px-4 md:px-8">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#877E6F] sm:text-[11px] sm:tracking-[0.2em]">
              Регламент и подход
            </p>
            <h2 className="mt-2 break-words font-serif text-[clamp(22px,6vw,38px)] leading-[1.12] font-normal uppercase tracking-[0.04em] text-[#373026] sm:tracking-[0.07em]">
              Порядок приёмки и ремонта
            </h2>
            <div className="my-5 h-px w-8 bg-[#877E6F]" />

            <div className="rounded-[2px] border border-[#D9D3C5] bg-[#EDE6DC] p-5">
              <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#3E1012]">
                Сезонное предложение
              </div>
              <h3 className="mt-2 text-[14px] font-semibold text-[#373026]">
                {content.promoTitle}
              </h3>
              <p className="mt-1.5 text-[13px] leading-[1.6] text-[#6E6659]">
                {content.promoText}
              </p>
            </div>

            <a
              href="#booking"
              className="mt-6 inline-flex h-11 items-center gap-2.5 rounded-[2px] bg-[#3E1012] px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F7FCF6] transition-colors duration-150 hover:bg-[#4D1D1F]"
            >
              <span>Записаться на диагностику</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#111B13] lg:col-span-7">
            <Image
              src="/images/diagnostic-bench.jpg"
              alt="Ступичный узел, вентилируемый тормозной диск и динамометрический инструмент"
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute top-4 bottom-4 left-3.5 hidden w-px bg-[#D9D3C5] sm:block"
          >
            <div
              data-process-rail
              className="h-full w-full origin-top bg-[#3E1012]"
            />
          </div>

          <div
            data-stages-list
            className="grid grid-cols-1 gap-4 sm:pl-10 lg:grid-cols-2"
          >
            {WORKSHOP_STAGES.map((stage, index) => {
              const isActive = activeStage === index;
              return (
                <button
                  key={stage.index}
                  type="button"
                  data-stage-card
                  onClick={() => setActiveStage(index)}
                  className={`relative w-full rounded-[2px] border p-4 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E1012] sm:p-6 ${
                    isActive
                      ? "border-[#3E1012] bg-[#F4EFE7]"
                      : "border-[#D9D3C5] bg-[#EDE6DC] hover:border-[#877E6F]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums ${
                        isActive ? "text-[#3E1012]" : "text-[#877E6F]"
                      }`}
                    >
                      Этап {stage.index}
                    </span>
                    <span className="rounded-[2px] border border-[#D9D3C5] bg-[#EEE7DD] px-2.5 py-0.5 font-mono text-[11px] text-[#6E6659] tabular-nums">
                      {stage.metric}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[15px] font-semibold uppercase tracking-[0.03em] text-[#373026]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-[1.6] text-[#6E6659]">
                    {stage.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex flex-col justify-between gap-2 border-b border-[#D9D3C5] pb-4 sm:flex-row sm:items-end">
            <h3 className="font-serif text-[22px] uppercase tracking-[0.08em] text-[#373026]">
              Рабочие посты техцентра
            </h3>
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#877E6F]">
              Юнусабадский район · Ташкент
            </span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {GALLERY_PHOTOS.map((photo) => (
              <figure key={photo.src} className="group">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#111B13]">
                  <Image
                    src={photo.src}
                    alt={photo.caption}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="mt-2.5 text-[11px] uppercase tracking-[0.14em] text-[#6E6659]">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
