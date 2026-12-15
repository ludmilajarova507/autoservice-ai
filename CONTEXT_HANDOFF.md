# CONTEXT_HANDOFF — Журнал контекста проекта `autoservice-ai`

> Все 7 этапов из `TASKS.md` завершены и проверены.

## Итоговое состояние проекта
- **Статус:** Шаги 1–7 полностью выполнены, протестированы (`lint`, `typecheck`, `build`, Playwright E2E `5 passed`), задеплоены на Netlify и отправлены в GitHub (`https://github.com/ludmilajarova507/autoservice-ai`).
- **Продакшн URL (Netlify):** `https://apeks-service-uz.netlify.app`
- **Папка проекта:** `d:\Курсы ИИ разработчик\Уроки по курсу Al разработчик\autoservice-ai`

## Ключевые компоненты и решения
- **Дизайн-система (`DESIGN_SYSTEM.md`):** Heritage Automotive Editorial (`#111B13` / `#141E16` British Racing Green, `#EEE7DD` / `#EDE6DC` тёплый пергамент, `#3E1012` бордо, `#877E6F` латунь), локальные кириллические шрифты `Cormorant Garamond` + `Montserrat` + `JetBrains Mono`, фоновое зацикленное видео `hero-bg.mp4` (`Remotion` + `HyperFrames` + `FFmpeg`), все цены в узбекских сумах (`сум`), номера в формате `+998`, полное отсутствие ссылок и упоминаний `/admin` на главной странице `/`.
- **База данных (Neon PostgreSQL + Drizzle ORM + PGlite):** настроена через `neonctl` (`autoservice-ai`, `broad-dream-86771574`), таблицы `site_settings`, `services`, `qa_entries`, `chat_messages`, `bookings`, автоматический изолированный fallback на `@electric-sql/pglite` для тестовых запусков.
- **ИИ-ассистент (`gemini-3.1-flash-lite` / `groq`):**
  - `src/lib/text-match.ts` + `src/lib/ai-client.ts` + `/api/assistant/ask` — поиск ответа сначала в админской БД `qa_entries`, при отсутствии — обращение к LLM и автосохранение пары «вопрос + ответ» в БД.
  - Публичный виджет `AiAssistantWidget.tsx` работает в режиме чтения и диалога (без редактирования и удаления со стороны пользователя).
- **Админ-панель (`/admin`):**
  - Защищённый вход по `ADMIN_PASSWORD` + HMAC-SHA256 `httpOnly` cookie (`src/lib/auth.ts`).
  - Управление всеми 17 полями контента сайта, услугами в сумах, базой знаний Q&A (включая автосохранённые ответы ИИ), редактированием и удалением любых сообщений диалогов и заявками со статусом отправки в Telegram.
- **Telegram Mini App и единый бот:**
  - `src/lib/telegram.ts`, `src/lib/telegram-webapp.ts`, `/api/telegram/validate`, `/api/telegram/webhook`, автодоставка заявок с сайта и Mini App в Telegram-бот + ручная доотправка из админки.
- **E2E-тесты Playwright (`playwright.config.ts`, `tests/autoservice.spec.ts`):**
  - Покрыты главная страница и видео, форма `+998`, цикл «БД → ИИ → БД» в ассистенте, полный CRUD в `/admin`, Telegram Mini App + webhook (`5 passed`).
