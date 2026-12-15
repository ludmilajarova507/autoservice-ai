# TASKS — Пошаговый план разработки «Апекс Сервис»

> Работа ведётся строго по одному шагу за раз: после выполнения каждого шага — проверка `lint`, `typecheck`, `build`, коммит и загрузка в GitHub.

## Шаг 1. Инициализация проекта, локальные скиллы и документация
- [x] Создать папку `autoservice-ai` и структуру Next.js 16 (`--webpack`) + TypeScript + Tailwind v4 + Motion + GSAP
- [x] Локально подключить скиллы `unslop` и `design-taste-frontend` (`tasteskill.dev`) в `.agents/skills/`
- [x] Изучить `SKILL.md` и правила обоих скиллов
- [x] Создать `PRD.md`, `SPEC.md`, `TASKS.md`, `CONTEXT_HANDOFF.md`, `README.md`, `.env.example`
- [x] Проверить `lint`, `typecheck`, `build` и загрузить проект в GitHub

## Шаг 2. Визуальная часть сайта автосервиса (в узбекских сумах и с форматом `+998`)
- [x] Обновить `PRD.md`, `SPEC.md`, `TASKS.md`, `README.md` и `.env.example` под сумы (`UZS`), номера `+998`, Neon CLI и Telegram Mini App + Bot
- [x] Сгенерировать чистые визуалы автосервиса в `public/images/` (`hero-bay.jpg`, `diagnostic-bench.jpg`)
- [x] Создать `src/lib/default-content.ts` с прайсом в сумах (`сум`), телефонами `+998` и базовыми Q&A
- [x] Сверстать все секции `/` строго по правилам `unslop` и `design-taste-frontend` с анимациями `motion` и `gsap` (`ScrollTrigger`)
- [x] Сверстать зафиксированный снизу справа виджет ИИ-ассистента (демо-режим с поддержкой редактирования и удаления сообщений в UI)
- [x] Добавить заглушку `/admin` для навигации до реализации Шага 5
- [x] Проверить `lint`, `typecheck`, `build`, сделать коммит и загрузить в GitHub

## Шаг 3. База данных Neon PostgreSQL через Neon CLI + Drizzle ORM
- [x] Установить/проверить Neon CLI (`neonctl` v9.11.4), авторизоваться и подключить проект `autoservice-ai` (`broad-dream-86771574`) с `DATABASE_URL` в `.env.local`
- [x] Описать таблицы `site_settings`, `services`, `qa_entries`, `chat_messages`, `bookings` в `src/db/schema.ts`
- [x] Реализовать клиент БД (`@neondatabase/serverless` + локальный PGlite для изолированных E2E-тестов)
- [x] Применить схему через Drizzle CLI (`drizzle-kit push`) и загрузить данные в сумах (`db:seed`, драйвер `neon`: 17 настроек, 8 услуг, 6 Q&A)
- [x] Проверить `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Шаг 4. Backend API и ИИ-ассистент (`gemini-3.1-flash-lite` / `groq`)
- [x] Реализовать поиск по БД `qa_entries` (`src/lib/text-match.ts`) с приоритетом ответов из админки
- [x] Реализовать вызов `gemini-3.1-flash-lite` (`@google/genai`) и `groq` при отсутствии ответа в БД + автозапись нового вопроса и ответа в Neon
- [x] Реализовать загрузку истории сообщений (`GET /api/assistant/messages`) без возможности редактирования/удаления в публичном ассистенте
- [x] Подключить главную страницу `/` и виджет ассистента к реальным API и Neon БД
- [x] Проверить `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Шаг 5. Админ-панель (`/admin`)
- [x] Реализовать защищённый вход (`ADMIN_PASSWORD`, HMAC cookie)
- [x] Реализовать редактирование контента сайта (`site_settings`) и услуг в сумах (`services`)
- [x] Реализовать управление базой вопросов и ответов (`qa_entries`: поиск, фильтр, создание, редактирование, удаление)
- [x] Реализовать просмотр, редактирование и удаление сообщений диалогов (`chat_messages`)
- [x] Реализовать раздел обратной связи / заявок (`bookings`: статусы, удаление)
- [x] Проверить `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Шаг 6. Telegram Mini App и интеграция с Telegram-ботом
- [x] Подготовить проект к запуску как Telegram Mini App (WebApp SDK, safe-area, адаптация интерфейса, валидация `initData`)
- [x] Настроить единого Telegram-бота: отправка обратной связи и заявок с сайта и Mini App в админ-панель и в того же бота
- [x] Добавить отображение статуса доставки в Telegram в админ-панели
- [x] Проверить `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Шаг 7. E2E-тесты Playwright, линтеры и финальный релиз
- [x] Настроить `playwright.config.ts` и написать полный набор E2E-тестов (`tests/autoservice.spec.ts`)
- [x] Прогнать E2E-тесты Playwright (UI, анимации, БД-ответ, ИИ-фоллбэк с записью в БД, редактирование/удаление сообщений в админке, обратная связь и бот-webhook mock)
- [x] Провести финальный прогон `lint`, `typecheck`, `build`
- [x] Обновить `TASKS.md` и `CONTEXT_HANDOFF.md`, выполнить финальный коммит и пуш в GitHub
