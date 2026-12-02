import Link from "next/link";
import type { SiteContent } from "@/lib/default-content";

interface FooterProps {
  content: SiteContent;
}

export function Footer({ content }: FooterProps) {
  return (
    <footer className="bg-[#F7F4EE] py-12">
      <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-6 px-6 md:flex-row md:items-center md:px-10">
        <div>
          <div className="text-[16px] font-semibold text-[#1F1B16]">
            {content.brandName}
          </div>
          <p className="mt-1 text-[13px] text-[#7B7266]">
            {content.address} · {content.workingHours}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-[13px] text-[#5E554A]">
          <a href="#services" className="hover:text-[#1F1B16]">
            Услуги и цены
          </a>
          <a href="#process" className="hover:text-[#1F1B16]">
            Этапы работы
          </a>
          <a href="#faq" className="hover:text-[#1F1B16]">
            База знаний
          </a>
          <a href="#booking" className="hover:text-[#1F1B16]">
            Обратная связь
          </a>
          <Link href="/admin" className="hover:text-[#1F1B16]">
            Панель администратора
          </Link>
        </div>

        <div className="font-mono text-[12px] text-[#7B7266] tabular-nums">
          © 2026 {content.brandName}
        </div>
      </div>
    </footer>
  );
}
