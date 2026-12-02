# TASKS — План и прогресс разработки «Апекс Сервис»

## Этап 1. Инициализация проекта, локальные скиллы и документация
- [x] Создать папку `autoservice-ai` и структуру Next.js 16 + TypeScript + Tailwind v4 + Motion + GSAP
- [x] Локально подключить скиллы `unslop` и `design-taste-frontend` (`tasteskill.dev`) в `.agents/skills/`
- [x] Изучить `SKILL.md` обоих скиллов перед проектированием интерфейса
- [x] Создать `PRD.md`, `SPEC.md`, `TASKS.md`, `CONTEXT_HANDOFF.md`, `README.md`, `.env.example`
- [x] Проверить `lint`, `typecheck`, `build` и загрузить проект в GitHub

## Этап 2. База данных Neon PostgreSQL + Drizzle ORM
- [ ] Настроить `drizzle.config.ts` для PostgreSQL
- [ ] Описать таблицы `site_settings`, `services`, `qa_entries`, `chat_messages`, `bookings` в `src/db/schema.ts`
- [ ] Реализовать подключение к Neon (`@neondatabase/serverless`) и локальный fallback `@electric-sql/pglite` для тестов
- [ ] Добавить `src/db/defaults.ts` и `src/db/seed.ts`
- [ ] Проверить `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Этап 3. Backend API и ИИ-ассистент (БД → Gemini 3.1 Flash Lite / Groq → автозапись)
- [ ] Реализовать `src/lib/text-match.ts` (нормализация и поиск совпадений в `qa_entries`)
- [ ] Реализовать `src/lib/ai-client.ts` (`gemini-3.1-flash-lite` через `@google/genai` + поддержка `groq`)
- [ ] Реализовать `src/lib/auth.ts` (HMAC cookie-сессия для `/admin`) и `src/lib/content.ts`
- [ ] Создать все REST API маршруты (`/api/content`, `/api/bookings`, `/api/assistant/*`, `/api/admin/*`)
- [ ] Проверить `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Этап 4. Живой анимированный сайт автосервиса и виджет ИИ-ассистента
- [ ] Подготовить визуальные материалы автосервиса в `public/images/`
- [ ] Сверстать главную страницу `/` строго по правилам `unslop` и `design-taste-frontend`
- [ ] Добавить GSAP + ScrollTrigger и Motion-анимации (`prefers-reduced-motion`)
- [ ] Реализовать зафиксированный снизу справа виджет ИИ-ассистента с меткой источника и редактированием/удалением сообщений
- [ ] Проверить `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Этап 5. Админ-панель `/admin`
- [ ] Реализовать страницу входа и защищённый интерфейс `/admin`
- [ ] Реализовать вкладку редактирования контента сайта (`site_settings`)
- [ ] Реализовать управление услугами (`services`), базой Q&A (`qa_entries`), сообщениями (`chat_messages`) и заявками (`bookings`)
- [ ] Проверить `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Этап 6. E2E-тестирование Playwright, линтеры и финальный релиз
- [ ] Настроить `playwright.config.ts` с изолированной локальной БД
- [ ] Написать и прогнать E2E-тесты (`tests/autoservice.spec.ts`)
- [ ] Провести финальный прогон `lint`, `typecheck`, `build` и `test:e2e`
- [ ] Обновить `TASKS.md` и `CONTEXT_HANDOFF.md`, сделать финальный коммит и пуш в GitHub
