import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureDatabaseReady, qaEntries } from "@/db";
import { mapQaRow } from "@/lib/admin-service";
import { requireAdmin } from "@/lib/auth";
import { normalizeQuestion } from "@/lib/normalize";
import { parsePositiveId } from "@/lib/route-utils";

const patchQaSchema = z.object({
  question: z.string().trim().min(2).max(1000).optional(),
  answer: z.string().trim().min(2).max(4000).optional(),
  keywords: z.string().trim().max(500).optional(),
  isActive: z.boolean().optional(),
  source: z.enum(["admin", "ai"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id: rawId } = await context.params;
    const id = parsePositiveId(rawId);
    if (!id) {
      return NextResponse.json(
        { error: "Некорректный идентификатор записи." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = patchQaSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return NextResponse.json(
        { error: issue?.message || "Некорректные данные записи Q&A." },
        { status: 400 }
      );
    }

    const updateValues: Partial<typeof qaEntries.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (parsed.data.question !== undefined) {
      updateValues.question = parsed.data.question;
      updateValues.normalizedQuestion =
        normalizeQuestion(parsed.data.question) ||
        parsed.data.question.toLowerCase();
    }
    if (parsed.data.answer !== undefined) {
      updateValues.answer = parsed.data.answer;
    }
    if (parsed.data.keywords !== undefined) {
      updateValues.keywords = parsed.data.keywords;
    }
    if (parsed.data.isActive !== undefined) {
      updateValues.isActive = parsed.data.isActive;
    }
    if (parsed.data.source !== undefined) {
      updateValues.source = parsed.data.source;
    }

    const db = await ensureDatabaseReady();
    const [updated] = await db
      .update(qaEntries)
      .set(updateValues)
      .where(eq(qaEntries.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Запись Q&A не найдена." },
        { status: 404 }
      );
    }

    return NextResponse.json({ entry: mapQaRow(updated) });
  } catch (error) {
    console.error("[PATCH /api/admin/qa/[id]]", error);
    return NextResponse.json(
      { error: "Не удалось обновить запись Q&A." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id: rawId } = await context.params;
    const id = parsePositiveId(rawId);
    if (!id) {
      return NextResponse.json(
        { error: "Некорректный идентификатор записи." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const [deleted] = await db
      .delete(qaEntries)
      .where(eq(qaEntries.id, id))
      .returning({ id: qaEntries.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "Запись Q&A не найдена." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (error) {
    console.error("[DELETE /api/admin/qa/[id]]", error);
    return NextResponse.json(
      { error: "Не удалось удалить запись Q&A." },
      { status: 500 }
    );
  }
}
