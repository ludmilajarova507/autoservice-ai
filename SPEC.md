# SPEC — Техническая спецификация проекта «Апекс Сервис»

## 1. Архитектура и стек
- **Фреймворк:** Next.js 16 (`App Router`, сборка `--webpack` для стабильной работы с путями Windows/кириллицей).
- **Язык:** TypeScript (`strict: true`), валидация входных данных `zod`.
- **UI и стили:** Tailwind CSS v4 (`@tailwindcss/postcss`), шрифты `Manrope` и `JetBrains Mono` (`next/font/google`), иконки `lucide-react` (строго 16–18px, `strokeWidth={1.5}`).
- **Анимации:**
  - `gsap` + `gsap/ScrollTrigger` — таймлайн первого экрана, скролл-прогресс в шапке, анимация этапов цеха и числовых метрик (с очисткой через `gsap.context()` и проверкой `prefers-reduced-motion`).
  - `motion/react` — плавные переходы вкладок (`layoutId`), раскрытие FAQ, открытие/закрытие виджета ассистента, появление, редактирование и удаление сообщений.
- **База данных:** PostgreSQL (Neon через `@neondatabase/serverless` + `drizzle-orm/neon-http`). Для автономной локальной разработки и изолированного прогона E2E-тестов без облачного подключения используется встроенный PostgreSQL-совместимый движок `@electric-sql/pglite` (`drizzle-orm/pglite`) при отсутствии `DATABASE_URL`.
- **ИИ-провайдер:**
  - Основной: `gemini-3.1-flash-lite` через официальный SDK `@google/genai` (`client.interactions.create`).
  - Альтернативный: Groq Chat Completions API (`https://api.groq.com/openai/v1/chat/completions`, модель `llama-3.3-70b-versatile`) при `AI_PROVIDER=groq` или отсутствии `GEMINI_API_KEY`.

## 2. Схема базы данных PostgreSQL (`src/db/schema.ts`)

1. **`site_settings`**
   - `key` (`text`, PK) — ключ настройки (`brand_name`, `hero_title`, `hero_subtitle`, `hero_cta`, `phone`, `address`, `working_hours`, `email`, `about_title`, `about_text`, `promo_title`, `promo_text`, `warranty_months`, `years_experience`, `cars_serviced`)
   - `value` (`text`, not null)
   - `updated_at` (`timestamp`)

2. **`services`**
   - `id` (`serial`, PK)
   - `title` (`text`, not null)
   - `category` (`text`, not null)
   - `description` (`text`, not null)
   - `price_from` (`integer`, not null)
   - `duration` (`text`, not null)
   - `is_featured` (`boolean`, default `false`)
   - `sort_order` (`integer`, default `0`)
   - `created_at`, `updated_at` (`timestamp`)

3. **`qa_entries`**
   - `id` (`serial`, PK)
   - `question` (`text`, not null)
   - `normalized_question` (`text`, not null)
   - `answer` (`text`, not null)
   - `keywords` (`text`, default `""`)
   - `source` (`text`, default `"admin"`) — `"admin" | "ai"`
   - `is_active` (`boolean`, default `true`)
   - `hits` (`integer`, default `0`)
   - `created_at`, `updated_at` (`timestamp`)

4. **`chat_messages`**
   - `id` (`serial`, PK)
   - `session_id` (`text`, not null)
   - `role` (`text`, not null) — `"user" | "assistant"`
   - `content` (`text`, not null)
   - `source` (`text`, default `"user"`) — `"user" | "database" | "ai"`
   - `qa_entry_id` (`integer`, nullable FK -> `qa_entries.id` ON DELETE SET NULL)
   - `created_at`, `updated_at` (`timestamp`)

5. **`bookings`**
   - `id` (`serial`, PK)
   - `customer_name` (`text`, not null)
   - `phone` (`text`, not null)
   - `car_model` (`text`, not null)
   - `service_title` (`text`, not null)
   - `preferred_date` (`text`, not null)
   - `comment` (`text`, default `""`)
   - `status` (`text`, default `"new"`) — `"new" | "in_progress" | "done"`
   - `created_at` (`timestamp`)

## 3. Логика поиска и ИИ-фоллбэка (`src/lib/text-match.ts`, `src/lib/ai-client.ts`)
1. При поступлении вопроса `POST /api/assistant/ask` текст нормализуется (`ё -> е`, нижний регистр, удаление пунктуации).
2. Алгоритм `findBestQaMatch`:
   - Точное совпадение `normalized_question` → немедленный возврат.
   - Проверка близкого вхождения подстрок (если длина сопоставима).
   - Лексический скоринг по токенам вопроса и ключевым словам `keywords` (за вычетом стоп-слов) с порогом `score >= 0.62`, чтобы исключить ложные срабатывания на непохожих вопросах.
3. При отсутствии совпадения формируется системный промпт с актуальными параметрами автосервиса из `site_settings` и полным списком услуг из `services`.
4. Полученный от `gemini-3.1-flash-lite` (или Groq) ответ:
   - Сохраняется в `qa_entries` (`source = "ai"`, `is_active = true`, `hits = 1`).
   - Сохраняется в `chat_messages` (`source = "ai"`, `qa_entry_id = newQa.id`).
   - Возвращается клиенту. Повторный аналогичный вопрос будет найден уже в `qa_entries` (`source = "database"`).

## 4. API-эндпоинты
- `GET /api/content` — публичный контент сайта, услуги и активные FAQ.
- `POST /api/bookings` — создание заявки на запись.
- `POST /api/assistant/ask` — обработка вопроса ассистенту (БД → ИИ + автосохранение).
- `GET /api/assistant/messages?sessionId=...` — загрузка истории сообщений сессии.
- `PATCH /api/assistant/messages/[id]` — редактирование сообщения (проверка `sessionId` или админ-сессии).
- `DELETE /api/assistant/messages/[id]` — удаление сообщения (проверка `sessionId` или админ-сессии).
- `POST /api/admin/auth/login` / `logout` / `GET me` — авторизация администратора.
- `PUT /api/admin/content` — обновление настроек `site_settings`.
- `GET/POST /api/admin/services`, `PATCH/DELETE /api/admin/services/[id]` — управление услугами.
- `GET/POST /api/admin/qa`, `PATCH/DELETE /api/admin/qa/[id]` — управление базой Q&A.
- `GET /api/admin/messages`, `PATCH/DELETE /api/admin/messages/[id]` — управление всеми сообщениями чата.
- `GET /api/admin/bookings`, `PATCH/DELETE /api/admin/bookings/[id]` — управление заявками.

## 5. Дизайн-система (по скиллам `unslop` и `design-taste-frontend`)
- **Бизнес-тип (`tasteskill`):** `<html lang="ru" data-type="service">` + мета-теги `page-type="service"`, `site-kind="other"`.
- **Направление (`unslop`):**
  - *Продукт:* техцентр и кузовная/слесарная диагностика для частных автовладельцев.
  - *Характер:* точный, спокойный, инженерный, тёплый.
  - *Мир:* чистый бокс приёмки, инструментальный металл, тёплый бетон, технические спецификации.
  - *Палитра:* тёплая нейтральная шкала (`#F7F4EE` фон страницы, `#FDFBF7` карточки, `#EFE9DF` приподнятые поля, `#1F1B16` основной текст, `#5E554A` вторичный текст, `#7B7266` приглушённый текст, рамки `#1F1B16` 8% opacity) + контрастная тёмная полоса инженерных стандартов (`#161513`) + единый сигнальный автомобильный акцент терракотово-красный (`#C2410C` / `#B43C0A` с контрастом ≥ 4.5:1). Без фиолетовых оттенков, неона, свечений и градиентного текста.
  - *Типографика:* `Manrope` (веса 400, 500, 600) + `JetBrains Mono` (`tabular-nums`) для цен, времени работ и технических индексов. Без заглавного текста с широким трекингом и без восклицательных знаков.
  - *Деталь-подпись:* тонкие технические индексы `[01]`, `[02]` и метка источника ответа в ассистенте.
