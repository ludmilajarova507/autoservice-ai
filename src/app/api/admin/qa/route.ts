import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureDatabaseReady, qaEntries } from "@/db";
import { mapQaRow } from "@/lib/admin-service";
import { requireAdmin } from "@/lib/auth";
import { normalizeQuestion } from "@/lib/normalize";
import { extractKeywords } from "@/lib/text-match";

const createQaSchema = z.object({
  question: z.string().trim().min(2, "Введите вопрос").max(1000),
  answer: z.string().trim().min(2, "Введите ответ").max(4000),
  keywords: z.string().trim().max(500).optional().default(""),
  isActive: z.boolean().optional().default(true),
});

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const db = await ensureDatabaseReady();
    const rows = await db
      .select()
      .from(qaEntries)
      .orderBy(desc(qaEntries.updatedAt), desc(qaEntries.id));
    return NextResponse.json({ qaEntries: rows.map(mapQaRow) });
  } catch (error) {
    console.error("[GET /api/admin/qa]", error);
    return NextResponse.json(
      { error: "Не удалось загрузить базу вопросов и ответов." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json()) as unknown;
    const parsed = createQaSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return NextResponse.json(
        { error: issue?.message || "Некорректные данные вопроса." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const now = new Date();
    const normalized =
      normalizeQuestion(parsed.data.question) ||
      parsed.data.question.toLowerCase();
    const resolvedKeywords =
      parsed.data.keywords.trim() || extractKeywords(parsed.data.question);

    const [inserted] = await db
      .insert(qaEntries)
      .values({
        question: parsed.data.question,
        normalizedQuestion: normalized,
        answer: parsed.data.answer,
        keywords: resolvedKeywords,
        source: "admin",
        isActive: parsed.data.isActive,
        hits: 0,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return NextResponse.json({ entry: mapQaRow(inserted) }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/qa]", error);
    return NextResponse.json(
      { error: "Не удалось создать запись Q&A." },
      { status: 500 }
    );
  }
}
