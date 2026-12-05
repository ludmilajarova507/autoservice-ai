import type { SiteContent } from "@/lib/default-content";

interface FooterProps {
  content: SiteContent;
}

export function Footer({ content }: FooterProps) {
  return (
    <footer className="bg-[#09090B] py-12">
      <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-4 md:flex-row md:items-center md:px-6">
        <div>
          <div className="text-[15px] font-semibold text-[#FAFAFA]">
            {content.brandName}
          </div>
          <p className="mt-1 text-[13px] text-[#71717A]">
            {content.address} · {content.workingHours}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-[13px] text-[#A1A1AA]">
          <a href="#services" className="transition-colors hover:text-[#FAFAFA]">
            Услуги
          </a>
          <a href="#bento" className="transition-colors hover:text-[#FAFAFA]">
            Стандарты
          </a>
          <a href="#process" className="transition-colors hover:text-[#FAFAFA]">
            Этапы
          </a>
          <a href="#faq" className="transition-colors hover:text-[#FAFAFA]">
            Вопросы
          </a>
          <a href="#booking" className="transition-colors hover:text-[#FAFAFA]">
            Обратная связь
          </a>
        </div>

        <div className="font-mono text-[12px] text-[#71717A] tabular-nums">
          © 2026 {content.brandName}
        </div>
      </div>
    </footer>
  );
}
