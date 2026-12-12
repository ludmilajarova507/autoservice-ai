# CONTEXT_HANDOFF — Журнал контекста проекта `autoservice-ai`

> Этот файл обновляется после каждого крупного этапа и при приближении к лимиту контекста (200k токенов), чтобы при необходимости безопасно выполнить `/compact` без потери архитектуры и решений.

## Текущее состояние
- **Текущий этап:** Шаг 4 полностью завершён, проверен (`lint`, `typecheck`, `build`, smoke-тест всех API) и отправлен в GitHub (`https://github.com/ludmilajarova507/autoservice-ai`).
- **Папка проекта:** `d:\Курсы ИИ разработчик\Уроки по курсу Al разработчик\autoservice-ai`

## Реализовано на Шагах 1–4
- Визуальная часть сайта в стиле `21st.dev` на узбекских сумах (`сум`) и телефонах `+998`, без упоминаний админки на главной странице, с фоновым зацикленным видео `hero-bg.mp4` (`Remotion` + `HyperFrames` + `FFmpeg`).
- Облачная БД **Neon PostgreSQL** подключена через `neonctl` (`autoservice-ai`, `broad-dream-86771574`), таблицы созданы и заполнены (`db:seed`).
- **Серверный движок ИИ-ассистента (Шаг 4):**
  - `src/lib/text-match.ts` — нормализация, фильтрация стоп-слов, стемминг и поиск лучшего совпадения в `qa_entries` (приоритет записей `admin`).
  - `src/lib/ai-client.ts` — интеграция `gemini-3.1-flash-lite` (`@google/genai` Interactions API) и `groq` (`llama-3.3-70b-versatile`) с актуальным прайсом в сумах в системном промпте + `MOCK_AI=true` для тестов.
  - `src/lib/content-service.ts` — чтение контента, услуг и Q&A из Neon БД.
  - API-маршруты: `GET /api/content`, `POST /api/bookings`, `POST /api/assistant/ask` (БД → ИИ + автосохранение новой пары Q&A в Neon), `GET /api/assistant/messages`, `PATCH/DELETE /api/assistant/messages/[id]`.
  - Главная страница `src/app/page.tsx` переведена на динамический SSR из Neon (`force-dynamic`); `BookingSection.tsx` и `AiAssistantWidget.tsx` работают с реальными API и сохранением сессии.

## Следующий шаг
- **Шаг 5:** Админ-панель `/admin` (защищённый вход по паролю `ADMIN_PASSWORD`, редактирование контента сайта, услуг в сумах, базы Q&A, редактирование/удаление сообщений диалогов и управление заявками).
