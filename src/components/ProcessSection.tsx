"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Wrench } from "lucide-react";
import {
  WORKSHOP_STAGES,
  type SiteContent,
} from "@/lib/default-content";
import { SpotlightCard } from "./ui/SpotlightCard";

gsap.registerPlugin(ScrollTrigger);

interface ProcessSectionProps {
  content: SiteContent;
}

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
      className="border-b border-white/10 bg-[#0D0D10] py-16 md:py-24"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 px-4 md:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <p className="font-mono text-[12px] text-[#EA580C]">
              [03] Инженерный процесс
            </p>
            <h2 className="mt-2 text-[28px] leading-[1.12] font-medium tracking-[-0.02em] text-[#FAFAFA] md:text-[38px]">
              {content.aboutTitle}
            </h2>
            <p className="mt-4 text-[15px] leading-[1.6] text-[#A1A1AA]">
              {content.aboutText}
            </p>

            <SpotlightCard className="mt-8 border-[#EA580C]/25 bg-[#141211] p-6">
              <div className="flex items-center gap-2 text-[13px] font-medium text-[#F97316]">
                <Wrench className="h-4 w-4" strokeWidth={1.5} />
                <span>Сезонное предложение</span>
              </div>
              <h3 className="mt-2.5 text-[18px] font-medium text-[#FAFAFA]">
                {content.promoTitle}
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#A1A1AA]">
                {content.promoText}
              </p>
            </SpotlightCard>
          </div>
        </div>

        <div className="relative lg:col-span-7">
          <div
            aria-hidden="true"
            className="absolute top-4 bottom-4 left-3.5 hidden w-px bg-white/10 sm:block"
          >
            <div
              data-process-rail
              className="h-full w-full origin-top bg-[#EA580C]"
            />
          </div>

          <div data-stages-list className="space-y-4 sm:pl-10">
            {WORKSHOP_STAGES.map((stage, index) => {
              const isActive = activeStage === index;
              return (
                <button
                  key={stage.index}
                  type="button"
                  data-stage-card
                  onClick={() => setActiveStage(index)}
                  className={`relative w-full rounded-2xl border p-6 text-left transition-[border-color,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C] ${
                    isActive
                      ? "border-[#EA580C]/60 bg-[#18181B]"
                      : "border-white/10 bg-[#111113] hover:border-white/20"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-7 -left-[33px] hidden h-3 w-3 rounded-full border-2 transition-colors duration-200 sm:block ${
                      isActive
                        ? "border-[#EA580C] bg-[#EA580C]"
                        : "border-white/25 bg-[#0D0D10]"
                    }`}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[12px] tabular-nums ${
                        isActive ? "text-[#F97316]" : "text-[#71717A]"
                      }`}
                    >
                      Этап {stage.index}
                    </span>
                    <span className="rounded-md border border-white/10 bg-[#09090B] px-2.5 py-1 font-mono text-[12px] text-[#A1A1AA] tabular-nums">
                      {stage.metric}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[19px] font-medium text-[#FAFAFA]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#A1A1AA]">
                    {stage.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
