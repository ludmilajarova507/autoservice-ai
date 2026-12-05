"use client";

import { useState } from "react";
import {
  DEFAULT_QA_ENTRIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  type QaItem,
  type ServiceItem,
  type SiteContent,
} from "@/lib/default-content";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { BentoHighlights } from "./BentoHighlights";
import { ServicesSection } from "./ServicesSection";
import { ProcessSection } from "./ProcessSection";
import { FaqSection } from "./FaqSection";
import { BookingSection } from "./BookingSection";
import { Footer } from "./Footer";
import { AiAssistantWidget } from "./AiAssistantWidget";

interface AutoServiceShellProps {
  content?: SiteContent;
  services?: ServiceItem[];
  qaEntries?: QaItem[];
}

export function AutoServiceShell({
  content = DEFAULT_SITE_CONTENT,
  services = DEFAULT_SERVICES,
  qaEntries = DEFAULT_QA_ENTRIES,
}: AutoServiceShellProps) {
  const [selectedService, setSelectedService] = useState<string>(
    services[0]?.title || ""
  );
  const [assistantOpen, setAssistantOpen] = useState(false);

  function handleSelectService(serviceTitle: string) {
    setSelectedService(serviceTitle);
    const bookingEl = document.getElementById("booking");
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar
        brandName={content.brandName}
        phone={content.phone}
        ctaLabel={content.heroCta}
      />

      <main>
        <HeroSection
          content={content}
          onOpenAssistant={() => setAssistantOpen(true)}
        />

        <BentoHighlights
          content={content}
          onOpenAssistant={() => setAssistantOpen(true)}
        />

        <ServicesSection
          services={services}
          onSelectService={handleSelectService}
        />

        <ProcessSection content={content} />

        <FaqSection
          items={qaEntries}
          onOpenAssistant={() => setAssistantOpen(true)}
        />

        <BookingSection
          content={content}
          services={services}
          selectedService={selectedService}
          onChangeService={setSelectedService}
        />
      </main>

      <Footer content={content} />

      <AiAssistantWidget
        isOpen={assistantOpen}
        onToggle={setAssistantOpen}
        qaEntries={qaEntries}
      />
    </div>
  );
}
