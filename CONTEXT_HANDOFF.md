# CONTEXT_HANDOFF — Журнал контекста проекта `autoservice-ai`

> Этот файл обновляется после каждого крупного этапа и при приближении к лимиту контекста (200k токенов), чтобы при необходимости безопасно выполнить `/compact` без потери архитектуры и решений.

## Текущее состояние
- **Текущий этап:** Создано фоновое видео для Hero-секции (`Remotion` + `HyperFrames` + `FFmpeg`), подключено в `HeroSection.tsx`, локально установлены видео-скиллы. Шаги 1–3 полностью завершены.
- **Папка проекта:** `d:\Курсы ИИ разработчик\Уроки по курсу Al разработчик\autoservice-ai`

## Локальные скиллы (`.agents/skills/`)
- `unslop`, `design-taste-frontend` (дизайн без шаблонов)
- `remotion-best-practices`, `hyperframes`, `remotion-to-hyperframes`, `ffmpeg` (создание и оптимизация видео)

## Видео-пайплайн Hero-секции
- Композиция Remotion: `video/src/HeroVideo.tsx`, `video/src/Root.tsx`, `video/src/index.ts`, `remotion.config.ts` (300 кадров, 30 fps, 10-сек бесшовная петля из 3 сцен цеха + координатная сетка + медная развёртка).
- Композиция HyperFrames: `video/hyperframes/index.html` (`window.__timelines["hero-bg"]`).
- Оптимизация FFmpeg (`video/optimize.mjs`):
  - `public/videos/hero-bg.mp4` (`1280x720`, H.264, `faststart`, без звука, 998 KB)
  - `public/videos/hero-bg.webm` (`1280x720`, VP9, без звука, 693 KB)
  - `public/images/hero-poster.jpg` (81 KB)
- Интеграция: `src/components/HeroSection.tsx` (фоновое зацикленное видео, кнопка пауза/плей `data-testid="hero-video-toggle"`, учёт `prefers-reduced-motion`).

## Следующий шаг
- **Шаг 4:** Backend API и движок ИИ-ассистента (`gemini-3.1-flash-lite` / `groq`) с приоритетом ответов из БД, автосохранением новых пар Q&A в Neon, редактированием/удалением сообщений и подключением к главной странице `/`.
