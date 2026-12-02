# CONTEXT_HANDOFF — Журнал контекста проекта `autoservice-ai`

> Этот файл обновляется после каждого крупного этапа и при приближении к лимиту контекста (200k токенов), чтобы при необходимости безопасно выполнить `/compact` без потери архитектуры и решений.

## Текущее состояние
- **Текущий этап:** Шаг 3 завершён, проверен и отправлен в GitHub (`https://github.com/ludmilajarova507/autoservice-ai`).
- **Папка проекта:** `d:\Курсы ИИ разработчик\Уроки по курсу Al разработчик\autoservice-ai`

## Реализовано на Шаге 3
- Установлен `neonctl` v9.11.4 в `devDependencies`, добавлены npm-скрипты `neon:auth`, `neon:me`, `neon:projects`, `db:push`, `db:seed`, `db:studio`.
- Создан `drizzle.config.ts` (`dialect: "postgresql"`, `schema: "./src/db/schema.ts"`).
- Создана PostgreSQL-схема `src/db/schema.ts`: `site_settings`, `services` (`price_from` в сумах), `qa_entries`, `chat_messages`, `bookings` (включая поля `source`, `telegram_user_id`, `telegram_sent`).
- Реализован двойной клиент `src/db/client.ts` + серверная обёртка `src/db/index.ts` (`server-only`):
  - при наличии `DATABASE_URL` подключается к Neon PostgreSQL (`@neondatabase/serverless` + `drizzle-orm/neon-http`);
  - при отсутствии `DATABASE_URL` (или для изолированных E2E-тестов) работает на локальном PostgreSQL `@electric-sql/pglite`.
- Создан `src/db/seed.ts` и успешно проверен `npm.cmd run db:seed` (17 настроек сайта, 8 услуг в сумах, 6 записей Q&A).
- Проверены `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`.

## Следующий шаг
- **Шаг 4:** Backend API и движок ИИ-ассистента (`gemini-3.1-flash-lite` / `groq`) с приоритетом ответов из БД админки, автосохранением новых пар Q&A, редактированием/удалением сообщений и подключением к главной странице `/`.
- Примечание: облачный `neonctl` ждёт авторизации пользователя в аккаунте Neon (подробная инструкция выдана в ответе Шага 3).
