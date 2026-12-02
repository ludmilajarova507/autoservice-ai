# SPEC — Техническая спецификация «Апекс Сервис»

## 1. Архитектура и порядок реализации
Разработка ведётся строго по шагам `TASKS.md`:
1. Шаг 1 — Каркас проекта, локальные скиллы (`unslop`, `design-taste-frontend`), документация, первый пуш в GitHub.
2. Шаг 2 — Полная визуальная часть сайта (цены в узбекских сумах `сум`, телефоны `+998`, анимации `motion` + `gsap`, виджет ассистента, форма обратной связи).
3. Шаг 3 — База данных **Neon PostgreSQL** через **Neon CLI** (`neonctl`) и Drizzle ORM (`drizzle-kit push`, `seed`).
4. Шаг 4 — Backend API и движок ИИ-ассистента (`gemini-3.1-flash-lite` / `groq`) с приоритетом БД, автозаписью новых пар Q&A и редактированием/удалением сообщений.
5. Шаг 5 — Админ-панель `/admin` (контент сайта, услуги, Q&A, сообщения, обратная связь/заявки).
6. Шаг 6 — Telegram Mini App и бот обратной связи (единый бот для Mini App и уведомлений о заявках с сайта).
7. Шаг 7 — E2E-тесты Playwright, финальные проверки линтера и сборки, пуш в GitHub.

## 2. Локализация и форматирование
- Валюта: `formatUzs(amount)` → `"180 000 сум"` (пробел между разрядами, `tabular-nums`).
- Телефоны: `formatUzPhone(raw)` и `isValidUzPhone(phone)` → формат `+998 XX XXX-XX-XX` (9 значащих цифр после `+998`).
- Адрес: `"ул. Амира Темура, Юнусабадский район, Ташкент"` (улица и район без номера дома и индекса по правилу 9 `design-taste-frontend`).

## 3. Дизайн-система (`unslop` + `design-taste-frontend`)
- Бизнес-тип: `<html lang="ru" data-type="service">`, мета `page-type="service"`, `site-kind="other"`.
- Палитра: тёплая архитектурная светлая основа (`#F7F4EE` фон, `#FDFBF7` карточки, `#EFE9DF` приподнятые поля, `#1F1B16` основной текст, `#5E554A` вторичный, `#7B7266` приглушённый, рамки `rgba(31,27,22,0.08)`), контрастная тёмная полоса процесса (`#161513` с текстом `#EFE9DE`), единый акцент `#C2410C` / `#9A3412`. Никаких фиолетовых тонов, градиентного текста, свечений, эмодзи или восклицательных знаков.
- Типографика: `Manrope` (400, 500, 600) + `JetBrains Mono` (`tabular-nums`).
- Иконки: `lucide-react` (16–18px, `strokeWidth={1.5}`).
- Анимации:
  - `gsap`: однократный вход Hero (`power3.out`, `~1.0s`) + `ScrollTrigger` для интерактивной шкалы 4 этапов цеха (контент читаем сразу, уважается `prefers-reduced-motion`).
  - `motion/react`: sliding pill вкладок категорий (`layoutId`), переходы карточек, выдвижной виджет ИИ-ассистента, появление/редактирование/удаление сообщений.

## 4. Схема БД Neon PostgreSQL (Шаг 3) и API (Шаг 4–6)
- Таблицы: `site_settings`, `services` (`price_from` в целых сумах), `qa_entries` (`source`: `'admin' | 'ai'`), `chat_messages` (`role`, `content`, `source`, `qa_entry_id`), `bookings` (`customer_name`, `phone`, `car_model`, `service_title`, `preferred_date`, `comment`, `source`: `'web' | 'telegram'`, `telegram_user_id`, `status`, `telegram_sent`).
- Подключение к Neon через Neon CLI (`neonctl`) и `@neondatabase/serverless` + `drizzle-orm/neon-http`, с изолированным локальным `@electric-sql/pglite` для E2E-тестов Playwright.
- Интеграция Telegram:
  - Клиент: подключение Telegram WebApp SDK (`window.Telegram?.WebApp`), автоопределение режима Mini App, учёт safe-area и настройка `BackButton` / `ready()` / `expand()`.
  - Сервер: `POST /api/bookings` сохраняет заявку в БД и вызывает `sendTelegramBookingNotification()` к Telegram Bot API (`sendMessage`) с форматированием для мастера.
