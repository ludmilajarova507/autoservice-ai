# CONTEXT_HANDOFF — Журнал контекста проекта `autoservice-ai`

> Этот файл обновляется после каждого крупного этапа и при приближении к лимиту контекста (200k токенов), чтобы при необходимости безопасно выполнить `/compact` без потери архитектуры и решений.

## Текущее состояние
- **Текущий этап:** Шаг 6 (Telegram Mini App и единый Telegram-бот) завершён, проверен (`lint`, `typecheck`, `build`, smoke-тест HMAC/webhook/delivery) и отправлен в GitHub (`https://github.com/ludmilajarova507/autoservice-ai`).
- **Папка проекта:** `d:\Курсы ИИ разработчик\Уроки по курсу Al разработчик\autoservice-ai`

## Реализовано на Шагах 1–5
- **Дизайн-система (`DESIGN_SYSTEM.md`):** палитра `#111B13` / `#141E16` (British Racing Green), `#EEE7DD` / `#EDE6DC` (тёплый пергамент), `#3E1012` (бордо), `#877E6F` (античная латунь), шрифты `Cormorant Garamond` + `Montserrat` + `JetBrains Mono` (`@fontsource/*`), строгие закругления `0px–4px`, без упоминаний админки на главной странице, с фоновым зацикленным видео `hero-bg.mp4`.
- Облачная БД **Neon PostgreSQL** подключена через `neonctl` (`autoservice-ai`, `broad-dream-86771574`), таблицы созданы и заполнены (`db:seed`).
- **Серверный движок ИИ-ассистента (Шаг 4):**
  - `src/lib/text-match.ts` — нормализация, фильтрация стоп-слов, стемминг и поиск лучшего совпадения в `qa_entries` (приоритет записей `admin`).
  - `src/lib/ai-client.ts` — интеграция `gemini-3.1-flash-lite` (`@google/genai` Interactions API) и `groq` (`llama-3.3-70b-versatile`) с актуальным прайсом в сумах в системном промпте + `MOCK_AI=true` для тестов.
  - `src/lib/content-service.ts` — чтение контента, услуг и Q&A из Neon БД.
  - API-маршруты: `GET /api/content`, `POST /api/bookings`, `POST /api/assistant/ask` (БД → ИИ + автосохранение новой пары Q&A в Neon), `GET /api/assistant/messages` (публичный виджет ассистента работает только на чтение/диалог; редактирование и удаление сообщений доступны исключительно в админ-панели `/admin`).
- **Админ-панель `/admin` (Шаг 5):**
  - `src/lib/auth.ts` — подписанная HMAC-SHA256 `httpOnly` cookie (`apex_admin_session`), проверка пароля `ADMIN_PASSWORD` через `timingSafeEqual`, `requireAdmin()`.
  - `src/lib/admin-service.ts`, `src/lib/admin-types.ts` — серверная загрузка сводки, контента, услуг, базы Q&A, сообщений и заявок.
  - Защищённые API-маршруты в `src/app/api/admin/`: `auth/{login,logout,me}`, `overview`, `content`, `services(/[id])`, `qa(/[id])`, `messages(/[id])`, `bookings(/[id])`.
  - Интерфейс в `src/app/admin/page.tsx` и `src/components/admin/` (вход по паролю, KPI-карточки и 5 вкладок: контент сайта, услуги в сумах, база Q&A с пометкой записей ИИ, редактирование/удаление любых сообщений чата, управление статусами заявок и индикатором отправки в Telegram).

- **Telegram Mini App и единый бот (Шаг 6):**
  - `src/lib/telegram.ts` — HMAC-SHA256 валидация `initData` (`WebAppData`), форматирование заявок для Telegram, отправка заявок и меню Mini App через Bot API (`MOCK_TELEGRAM=true` для тестов).
  - `src/lib/telegram-webapp.ts`, `src/app/layout.tsx`, `src/app/globals.css` — скрипт `telegram-web-app.js`, `viewport-fit=cover`, safe-area отступы, адаптация `AutoServiceShell`, `BookingSection` и `AiAssistantWidget`.
  - API: `POST /api/telegram/validate`, `POST /api/telegram/webhook`, автоотправка в `POST /api/bookings` и повторная отправка `POST /api/admin/bookings/[id]/resend` с индикатором в `BookingsTab.tsx`.

## Следующий шаг
- **Шаг 7:** Конфигурация `playwright.config.ts`, полный набор E2E-тестов (`tests/autoservice.spec.ts`), прогон Playwright, финальные `lint`, `typecheck`, `build` и релиз в GitHub.
