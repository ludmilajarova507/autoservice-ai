import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { chatMessages, ensureDatabaseReady, qaEntries } from "@/db";
import { AiConfigurationError, askAiAssistant } from "@/lib/ai-client";
import { getPublicSiteData } from "@/lib/content-service";
import { normalizeQuestion } from "@/lib/normalize";
import { extractKeywords, findBestQaMatch } from "@/lib/text-match";

const askSchema = z.object({
  sessionId: z.string().trim().min(4).max(120),
  question: z
    .string()
    .trim()
    .min(2, "Вопрос слишком короткий")
    .max(1000, "Вопрос слишком длинный"),
});

function serializeMessage(row: typeof chatMessages.$inferSelect) {
  return {
    id: row.id,
    sessionId: row.sessionId,
    role: row.role === "assistant" ? ("assistant" as const) : ("user" as const),
    content: row.content,
    source:
      row.source === "database" || row.source === "ai"
        ? (row.source as "database" | "ai")
        : ("user" as const),
    qaEntryId: row.qaEntryId ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = askSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Некорректный формат запроса." },
        { status: 400 }
      );
    }

    const { sessionId, question } = parsed.data;
    const db = await ensureDatabaseReady();

    const [savedUserMsg] = await db
      .insert(chatMessages)
      .values({
        sessionId,
        role: "user",
        content: question,
        source: "user",
        qaEntryId: null,
      })
      .returning();

    const activeQaEntries = await db
      .select()
      .from(qaEntries)
      .where(eq(qaEntries.isActive, true));

    const matchedQa = findBestQaMatch(question, activeQaEntries);

    if (matchedQa) {
      await db
        .update(qaEntries)
        .set({
          hits: sql`${qaEntries.hits} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(qaEntries.id, matchedQa.id));

      const [savedAssistantMsg] = await db
        .insert(chatMessages)
        .values({
          sessionId,
          role: "assistant",
          content: matchedQa.answer,
          source: "database",
          qaEntryId: matchedQa.id,
        })
        .returning();

      return NextResponse.json({
        userMessage: serializeMessage(savedUserMsg),
        assistantMessage: serializeMessage(savedAssistantMsg),
        source: "database" as const,
        qaEntryId: matchedQa.id,
      });
    }

    try {
      const { content, services } = await getPublicSiteData();
      const aiResult = await askAiAssistant({
        question,
        content,
        services,
      });

      const [createdQa] = await db
        .insert(qaEntries)
        .values({
          question,
          normalizedQuestion: normalizeQuestion(question),
          answer: aiResult.answer,
          keywords: extractKeywords(question),
          source: "ai",
          isActive: true,
          hits: 1,
        })
        .returning();

      const [savedAssistantMsg] = await db
        .insert(chatMessages)
        .values({
          sessionId,
          role: "assistant",
          content: aiResult.answer,
          source: "ai",
          qaEntryId: createdQa.id,
        })
        .returning();

      return NextResponse.json({
        userMessage: serializeMessage(savedUserMsg),
        assistantMessage: serializeMessage(savedAssistantMsg),
        source: "ai" as const,
        qaEntryId: createdQa.id,
        provider: aiResult.provider,
        model: aiResult.model,
      });
    } catch (aiError) {
      if (aiError instanceof AiConfigurationError) {
        return NextResponse.json(
          {
            error: aiError.message,
            code: aiError.code,
            userMessage: serializeMessage(savedUserMsg),
          },
          { status: 503 }
        );
      }
      throw aiError;
    }
  } catch (error) {
    console.error("[POST /api/assistant/ask]", error);
    return NextResponse.json(
      { error: "Не удалось обработать вопрос. Повторите попытку позже." },
      { status: 500 }
    );
  }
}
