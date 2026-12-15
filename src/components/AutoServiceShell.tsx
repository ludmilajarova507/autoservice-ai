"use client";

import { useState } from "react";
import { CalendarCheck, ListChecks, MessageSquare, Wrench } from "lucide-react";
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
    <div
      className={`min-h-screen bg-[#EEE7DD] text-[#373026] ${
        isTelegram ? "pb-20" : ""
      }`}
    >
      {isTelegram && (
        <div
          data-testid="telegram-miniapp-banner"
          className="border-b border-[#F7FCF6]/12 bg-[#141E16] px-3 py-1.5 text-center text-[10px] uppercase tracking-[0.14em] text-[#C8C4BA]"
        >
          Telegram Mini App · {content.brandName}
          {telegramUser?.username ? ` · @${telegramUser.username}` : ""}
        </div>
      )}

      <Navbar
        brandName={content.brandName}
        phone={content.phone}
        ctaLabel={content.heroCta}
        isTelegram={isTelegram}
      />

      <main>
        <HeroSection
          content={content}
          isTelegram={isTelegram}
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
        isTelegram={isTelegram}
      />

      {isTelegram && (
        <nav
          data-testid="telegram-miniapp-dock"
          aria-label="Навигация Mini App"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[#F7FCF6]/15 bg-[#111B13]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
        >
          <div className="mx-auto grid max-w-[640px] grid-cols-4 gap-1 px-2 py-1.5">
            <a
              href="#services"
              className="flex flex-col items-center justify-center gap-1 rounded-[2px] py-1.5 text-[10px] font-medium uppercase tracking-[0.08em] text-[#C8C4BA] transition-colors hover:bg-[#1C281F] hover:text-[#F7FCF6]"
            >
              <Wrench className="h-4 w-4 text-[#877E6F]" strokeWidth={1.5} />
              <span>Услуги</span>
            </a>
            <a
              href="#process"
              className="flex flex-col items-center justify-center gap-1 rounded-[2px] py-1.5 text-[10px] font-medium uppercase tracking-[0.08em] text-[#C8C4BA] transition-colors hover:bg-[#1C281F] hover:text-[#F7FCF6]"
            >
              <ListChecks className="h-4 w-4 text-[#877E6F]" strokeWidth={1.5} />
              <span>Этапы</span>
            </a>
            <a
              href="#booking"
              className="flex flex-col items-center justify-center gap-1 rounded-[2px] py-1.5 text-[10px] font-medium uppercase tracking-[0.08em] text-[#C8C4BA] transition-colors hover:bg-[#1C281F] hover:text-[#F7FCF6]"
            >
              <CalendarCheck
                className="h-4 w-4 text-[#877E6F]"
                strokeWidth={1.5}
              />
              <span>Запись</span>
            </a>
            <button
              type="button"
              data-testid="assistant-toggle"
              aria-expanded={assistantOpen}
              onClick={() => setAssistantOpen(!assistantOpen)}
              className="flex flex-col items-center justify-center gap-1 rounded-[2px] border border-[#B08C8C] bg-[#3E1012] py-1.5 text-[10px] font-medium uppercase tracking-[0.08em] text-[#F7FCF6] transition-colors hover:bg-[#4D1D1F]"
            >
              <MessageSquare className="h-4 w-4 text-[#F7FCF6]" strokeWidth={1.5} />
              <span>{assistantOpen ? "Скрыть" : "ИИ-мастер"}</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
