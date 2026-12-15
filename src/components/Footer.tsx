import { Shield } from "lucide-react";
import type { SiteContent } from "@/lib/default-content";

interface FooterProps {
  content: SiteContent;
}

export function Footer({ content }: FooterProps) {
  return (
    <footer className="border-t border-[#F7FCF6]/10 bg-[#141E16] text-[#C8C4BA]">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-4 py-14 md:grid-cols-4 md:px-8">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#877E6F] text-[#C8C4BA]">
              <Shield className="h-4 w-4" strokeWidth={1.35} />
            </span>
            <div>
              <div className="font-serif text-[17px] uppercase tracking-[0.14em] text-[#F7FCF6]">
                {content.brandName}
              </div>
              <div className="text-[9px] uppercase tracking-[0.2em] text-[#877E6F]">
                Ташкент · Автотехцентр
              </div>
            </div>
          </div>
          <p className="mt-4 text-[12px] leading-[1.65] text-[#877E6F]">
            Точная диагностика и регламентный ремонт европейских, азиатских и
            местных автомобилей с гарантией по договору.
          </p>
        </div>

        <div>
          <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#F7FCF6]">
            Навигация
          </h3>
          <ul className="mt-4 space-y-2.5 text-[12px]">
            <li>
              <a
                href="#services"
                className="transition-colors hover:text-[#F7FCF6]"
              >
                Услуги и прайс
              </a>
            </li>
            <li>
              <a
                href="#bento"
                className="transition-colors hover:text-[#F7FCF6]"
              >
                Стандарты работы
              </a>
            </li>
            <li>
              <a
                href="#process"
                className="transition-colors hover:text-[#F7FCF6]"
              >
                Этапы ремонта
              </a>
            </li>
            <li>
              <a href="#faq" className="transition-colors hover:text-[#F7FCF6]">
                Частые вопросы
              </a>
            </li>
            <li>
              <a
                href="#booking"
                className="transition-colors hover:text-[#F7FCF6]"
              >
                Запись на сервис
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#F7FCF6]">
            Направления
          </h3>
          <ul className="mt-4 space-y-2.5 text-[12px] text-[#C8C4BA]">
            <li>Компьютерная диагностика</li>
            <li>Плановое ТО и масла</li>
            <li>Ходовая и тормоза</li>
            <li>Двигатель и АКПП</li>
            <li>Автоэлектрика и CAN-шина</li>
          </ul>
        </div>

        <div>
          <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#F7FCF6]">
            Контакты
          </h3>
          <ul className="mt-4 space-y-2.5 text-[12px]">
            <li>{content.email}</li>
            <li className="font-mono text-[#F7FCF6] tabular-nums">
              {content.phone}
            </li>
            <li>{content.address}</li>
            <li className="text-[#877E6F]">{content.workingHours}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#F7FCF6]/10">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-3 px-4 py-5 text-[11px] text-[#877E6F] md:flex-row md:items-center md:px-8">
          <div className="tabular-nums">© 2026 {content.brandName}</div>
          <div>Все цены указаны в узбекских сумах (UZS)</div>
        </div>
      </div>
    </footer>
  );
}
