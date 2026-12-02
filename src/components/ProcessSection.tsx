"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Wrench } from "lucide-react";
import {
  WORKSHOP_STAGES,
  type SiteContent,
} from "@/lib/default-content";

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

      gsap.from("[data-bench-frame]", {
        scale: 1.03,
        duration: 0.9,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "[data-bench-frame]",
          start: "top 80%",
          once: true,
        },
        clearProps: "transform",
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="border-b border-[#EFE9DE]/10 bg-[#161513] py-16 text-[#EFE9DE] md:py-24"
    >
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-12 px-6 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-[13px] text-[#8A847A]">
            [02] Инженерный стандарт
          </p>
          <h2 className="mt-2 text-[28px] leading-[1.15] font-medium tracking-[-0.015em] text-[#EFE9DE] md:text-[36px]">
            {content.aboutTitle}
          </h2>
          <p className="mt-4 text-[15px] leading-[1.6] text-[#AAA398]">
            {content.aboutText}
          </p>

          <div
            data-bench-frame
            className="relative mt-8 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#EFE9DE]/12 bg-[#1C1A18]"
          >
            <Image
              src="/images/diagnostic-bench.jpg"
              alt="Ступичный узел, тормозной диск и динамометрический ключ на верстаке цеха"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover transition-transform duration-500 ease-out hover:scale-[1.02]"
            />
          </div>

          <div className="mt-6 rounded-xl border border-[#EFE9DE]/12 bg-[#1F1D1A] p-5">
            <div className="flex items-center gap-2 text-[13px] font-medium text-[#E06D3B]">
              <Wrench className="h-4 w-4" strokeWidth={1.5} />
              <span>Сезонное предложение</span>
            </div>
            <h3 className="mt-2 text-[17px] font-medium text-[#EFE9DE]">
              {content.promoTitle}
            </h3>
            <p className="mt-1.5 text-[14px] leading-[1.55] text-[#AAA398]">
              {content.promoText}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 lg:pt-8">
          <div className="space-y-4">
            {WORKSHOP_STAGES.map((stage, index) => {
              const isActive = activeStage === index;
              return (
                <button
                  key={stage.index}
                  type="button"
                  data-stage-card
                  onClick={() => setActiveStage(index)}
                  className={`w-full rounded-xl border p-6 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C] ${
                    isActive
                      ? "border-[#C2410C]/70 bg-[#262421]"
                      : "border-[#EFE9DE]/10 bg-[#1C1A18] hover:border-[#EFE9DE]/20"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[13px] tabular-nums ${
                        isActive ? "text-[#E06D3B]" : "text-[#8A847A]"
                      }`}
                    >
                      Этап {stage.index}
                    </span>
                    <span className="font-mono text-[13px] text-[#AAA398] tabular-nums">
                      {stage.metric}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-[19px] font-medium text-[#EFE9DE]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#AAA398]">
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
