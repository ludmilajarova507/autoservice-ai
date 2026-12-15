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
import { useTelegramWebApp } from "@/lib/telegram-webapp";
import { AiAssistantWidget } from "./AiAssistantWidget";
import { BentoHighlights } from "./BentoHighlights";
import { BookingSection } from "./BookingSection";
import { FaqSection } from "./FaqSection";
import { Footer } from "./Footer";
import { HeroSection } from "./HeroSection";
import { Navbar } from "./Navbar";
import { ProcessSection } from "./ProcessSection";
import { ServicesSection } from "./ServicesSection";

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
  const { isTelegram, user: telegramUser, initData, notifySuccess } =
    useTelegramWebApp();

  function handleSelectService(serviceTitle: string) {
    setSelectedService(serviceTitle);
    const bookingEl = document.getElementById("booking");
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <div className="min-h-screen bg-[#EEE7DD] text-[#373026]">
      {isTelegram && (
        <div
          data-testid="telegram-miniapp-banner"
          className="border-b border-[#F7FCF6]/12 bg-[#141E16] px-4 py-2 text-center text-[11px] uppercase tracking-[0.16em] text-[#C8C4BA]"
        >
          Telegram Mini App · {content.brandName}
          {telegramUser?.username ? ` · @${telegramUser.username}` : ""}
        </div>
      )}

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

        <ServicesSection
          services={services}
          onSelectService={handleSelectService}
        />

        <BentoHighlights
          content={content}
          onOpenAssistant={() => setAssistantOpen(true)}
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
          isTelegram={isTelegram}
          telegramUser={telegramUser}
          telegramInitData={initData}
          onTelegramSuccess={notifySuccess}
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
