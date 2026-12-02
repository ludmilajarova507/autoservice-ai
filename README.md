# Апекс Сервис — Автосервис с ИИ-ассистентом, Neon БД, админкой и Telegram Mini App

Веб-приложение и Telegram Mini App автотехцентра в Ташкенте на базе **Next.js 16**, **Neon PostgreSQL (Drizzle ORM + Neon CLI)**, **Motion + GSAP** и ИИ-ассистента на **Gemini 3.1 Flash Lite / Groq**.

## Особенности проекта
- Все цены указаны в **узбекских сумах (`сум` / UZS)**, телефоны — в формате Узбекистана (**`+998`**).
- **ИИ-ассистент снизу справа:** сначала ищет ответ в базе знаний админ-панели; если ответа нет — запрашивает `gemini-3.1-flash-lite` или `groq` и сохраняет пару «вопрос — ответ» в Neon. Поддерживает редактирование и удаление сообщений.
- **Админ-панель (`/admin`):** редактирование контента сайта, услуг в сумах, базы Q&A, истории сообщений и обратной связи с сайта.
- **Telegram Mini App и бот:** единый Telegram-бот открывает Mini App и получает уведомления о каждой заявке/обратной связи с сайта.

## Локальные скиллы дизайна
- `.agents/skills/unslop` (`heydamir/unslop`)
- `.agents/skills/design-taste-frontend` (`tasteskill.dev` / `Leonxlnx/taste-skill`)

## Команды разработки
```bash
npm.cmd run dev        # запуск dev-сервера (webpack)
npm.cmd run lint       # проверка ESLint
npm.cmd run typecheck  # проверка TypeScript
npm.cmd run build      # production-сборка (webpack)
npm.cmd run test:e2e   # E2E-тесты Playwright
```
