# CONTEXT_HANDOFF — Журнал контекста проекта `autoservice-ai`

> Этот файл обновляется после каждого крупного этапа и при приближении к лимиту контекста (200k токенов), чтобы при необходимости безопасно выполнить `/compact` без потери архитектуры и решений.

## Текущее состояние
- **Текущий этап:** Шаг 5 (Админ-панель `/admin`) полностью завершён, проверен (`lint`, `typecheck`, `build`, изолированный API smoke-тест) и отправлен в GitHub (`https://github.com/ludmilajarova507/autoservice-ai`).
- **Папка проекта:** `d:\Курсы ИИ разработчик\Уроки по курсу Al разработчик\autoservice-ai`

## Реализовано на Шагах 1–5
- Визуальная часть сайта в стиле `21st.dev` на узбекских сумах (`сум`) и телефонах `+998`, без упоминаний админки на главной странице, с фоновым зацикленным видео `hero-bg.mp4` (`Remotion` + `HyperFrames` + `FFmpeg`).
- Облачная БД **Neon PostgreSQL** подключена через `neonctl` (`autoservice-ai`, `broad-dream-86771574`), таблицы созданы и заполнены (`db:seed`).
- **Серверный движок ИИ-ассистента (Шаг 4):**
  - `src/lib/text-match.ts` — нормализация, фильтрация стоп-слов, стемминг и поиск лучшего совпадения в `qa_entries` (приоритет записей `admin`).
  - `src/lib/ai-client.ts` — интеграция `gemini-3.1-flash-lite` (`@google/genai` Interactions API) и `groq` (`llama-3.3-70b-versatile`) с актуальным прайсом в сумах в системном промпте + `MOCK_AI=true` для тестов.
  - `src/lib/content-service.ts` — чтение контента, услуг и Q&A из Neon БД.
  - API-маршруты: `GET /api/content`, `POST /api/bookings`, `POST /api/assistant/ask` (БД → ИИ + автосохранение новой пары Q&A в Neon), `GET /api/assistant/messages`, `PATCH/DELETE /api/assistant/messages/[id]`.
- **Админ-панель `/admin` (Шаг 5):**
  - `src/lib/auth.ts` — подписанная HMAC-SHA256 `httpOnly` cookie (`apex_admin_session`), проверка пароля `ADMIN_PASSWORD` через `timingSafeEqual`, `requireAdmin()`.
  - `src/lib/admin-service.ts`, `src/lib/admin-types.ts` — серверная загрузка сводки, контента, услуг, базы Q&A, сообщений и заявок.
  - Защищённые API-маршруты в `src/app/api/admin/`: `auth/{login,logout,me}`, `overview`, `content`, `services(/[id])`, `qa(/[id])`, `messages(/[id])`, `bookings(/[id])`.
  - Интерфейс в `src/app/admin/page.tsx` и `src/components/admin/` (вход по паролю, KPI-карточки и 5 вкладок: контент сайта, услуги в сумах, база Q&A с пометкой записей ИИ, редактирование/удаление любых сообщений чата, управление статусами заявок и индикатором отправки в Telegram).

## Следующий шаг
- **Шаг 6:** Подготовка Telegram Mini App (Telegram WebApp SDK, safe-area, проверка `initData`) и единый Telegram-бот (отправка заявок с сайта и Mini App в админку и в бота, webhook с кнопкой Mini App, подробная инструкция по `@BotFather`).
