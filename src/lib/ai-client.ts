import "server-only";
import { GoogleGenAI } from "@google/genai";
import {
  formatUzs,
  type ServiceItem,
  type SiteContent,
} from "./default-content";

export class AiConfigurationError extends Error {
  readonly code = "AI_NOT_CONFIGURED" as const;

  constructor(message: string) {
    super(message);
    this.name = "AiConfigurationError";
  }
}

export interface AskAiParams {
  question: string;
  content: SiteContent;
  services: ServiceItem[];
}

export interface AskAiResult {
  answer: string;
  provider: "gemini" | "groq" | "mock";
  model: string;
}

function buildSystemPrompt(
  content: SiteContent,
  services: ServiceItem[]
): string {
  const servicesList = services
    .map(
      (s) =>
        `- ${s.title} (${s.category}): от ${formatUzs(s.priceFrom)}, время: ${s.duration}. ${s.description}`
    )
    .join("\n");

  return [
    `Ты — опытный мастер-приёмщик и технический консультант автосервиса «${content.brandName}» в Ташкенте.`,
    `Адрес: ${content.address}. График работы: ${content.workingHours}. Телефон: ${content.phone}.`,
    `Гарантия на выполненные работы: до ${content.warrantyMonths} месяцев.`,
    "",
    "Актуальный прайс-лист автосервиса (все цены в узбекских сумах):",
    servicesList,
    "",
    "Правила ответа:",
    "1. Отвечай строго на русском языке, кратко и по делу (2–4 предложения), без лишней воды, эмодзи и восклицательных знаков.",
    "2. Все цены указывай только в узбекских сумах (например: от 180 000 сум).",
    "3. Опирайся на приведённый прайс и параметры техцентра. Если точная стоимость зависит от марки авто и осмотра на подъёмнике, укажи ориентир или предложи записаться через форму на сайте или по телефону.",
    "4. Никогда не придумывай несуществующие акции, адреса или номера телефонов.",
  ].join("\n");
}

export async function askAiAssistant({
  question,
  content,
  services,
}: AskAiParams): Promise<AskAiResult> {
  if (process.env.MOCK_AI === "true") {
    return {
      answer: `По вопросу «${question}»: мы выполняем такие работы в техцентре «${content.brandName}» в Ташкенте. Первичная диагностика начинается от 180 000 сум, точную смету в сумах согласуем до ремонта. Записаться можно на сайте или по номеру ${content.phone}.`,
      provider: "mock",
      model: "mock-ai",
    };
  }

  const systemPrompt = buildSystemPrompt(content, services);
  const preferredProvider =
    process.env.AI_PROVIDER?.trim().toLowerCase() || "gemini";
  const geminiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const groqKey = process.env.GROQ_API_KEY?.trim() || "";

  const shouldUseGroq =
    (preferredProvider === "groq" && Boolean(groqKey)) ||
    (!geminiKey && Boolean(groqKey));

  if (shouldUseGroq) {
    const model = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 450,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: question },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(
        `Ошибка Groq API (${response.status}): ${errText.slice(0, 200)}`
      );
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const answer = data.choices?.[0]?.message?.content?.trim();
    if (!answer) {
      throw new Error("Groq API вернул пустой ответ.");
    }

    return { answer, provider: "groq", model };
  }

  if (geminiKey) {
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
    const client = new GoogleGenAI({ apiKey: geminiKey });

    const interaction = await client.interactions.create({
      model,
      system_instruction: systemPrompt,
      input: question,
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      throw new Error("Gemini API вернул пустой ответ.");
    }

    return { answer, provider: "gemini", model };
  }

  throw new AiConfigurationError(
    "ИИ-ассистент не настроен: добавьте GEMINI_API_KEY (для gemini-3.1-flash-lite) или GROQ_API_KEY в файл .env.local и перезапустите сервер."
  );
}
