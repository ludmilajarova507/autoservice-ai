# CONTEXT_HANDOFF — Журнал контекста проекта `autoservice-ai`

> Этот файл обновляется после каждого крупного этапа и при приближении к лимиту контекста (200k токенов), чтобы при необходимости безопасно выполнить `/compact` без потери архитектуры и решений.

## Текущее состояние
- **Текущий этап:** Шаг 2 завершён, проверен и отправлен в GitHub (`https://github.com/ludmilajarova507/autoservice-ai`).
- **Папка проекта:** `d:\Курсы ИИ разработчик\Уроки по курсу Al разработчик\autoservice-ai`
- **Локальные скиллы:** `.agents/skills/unslop/` и `.agents/skills/design-taste-frontend/` (`tasteskill.dev`).

## Реализовано на Шагах 1–2
- Каркас Next.js 16 (`--webpack`), Tailwind CSS v4, TypeScript (`strict`), локальные шрифты `@fontsource/manrope` и `@fontsource/jetbrains-mono`.
- Документация: `PRD.md`, `SPEC.md`, `TASKS.md`, `CONTEXT_HANDOFF.md`, `README.md`, `.env.example`.
- Форматирование и дефолтные данные в узбекских сумах (`formatUzs`, `180 000 сум` — `950 000 сум`) и телефонах Узбекистана (`formatUzPhone`, `isValidUzPhone`, `+998 71 200-42-18`) в `src/lib/default-content.ts`.
- Визуальные фото в `public/images/hero-bay.jpg` и `public/images/diagnostic-bench.jpg`.
- UI-компоненты: `Navbar.tsx`, `HeroSection.tsx` (GSAP вход), `ServicesSection.tsx` (Motion-фильтры по категориям, цены в сумах), `ProcessSection.tsx` (тёмная полоса цеха + GSAP ScrollTrigger на 4 этапах), `FaqSection.tsx`, `BookingSection.tsx` (форма обратной связи с маской `+998`), `Footer.tsx`, `AiAssistantWidget.tsx` (зафиксированный снизу справа, локальный поиск Q&A + демо-превью ИИ + редактирование и удаление сообщений), `AutoServiceShell.tsx`, заглушка `src/app/admin/page.tsx`.

## Следующий шаг
- **Шаг 3:** Подключение базы данных Neon PostgreSQL через Neon CLI (`neonctl`), схема Drizzle ORM (`src/db/schema.ts`), применение схемы и загрузка стартовых данных в сумах.
