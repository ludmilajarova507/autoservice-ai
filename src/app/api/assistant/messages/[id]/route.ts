import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { chatMessages, ensureDatabaseReady } from "@/db";

const patchSchema = z.object({
  sessionId: z.string().trim().min(4).max(120),
  content: z
    .string()
    .trim()
    .min(1, "Текст сообщения не может быть пустым")
    .max(4000),
});

function parseMessageId(rawId: string): number | null {
  const parsed = Number(rawId);
  if (!Number.isInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const messageId = parseMessageId(rawId);
    if (!messageId) {
      return NextResponse.json(
        { error: "Некорректный идентификатор сообщения." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Некорректные данные." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const [updated] = await db
      .update(chatMessages)
      .set({
        content: parsed.data.content,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(chatMessages.id, messageId),
          eq(chatMessages.sessionId, parsed.data.sessionId)
        )
      )
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Сообщение не найдено." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: {
        id: updated.id,
        sessionId: updated.sessionId,
        role: updated.role === "assistant" ? "assistant" : "user",
        content: updated.content,
        source:
          updated.source === "database" || updated.source === "ai"
            ? updated.source
            : "user",
        qaEntryId: updated.qaEntryId ?? null,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("[PATCH /api/assistant/messages/[id]]", error);
    return NextResponse.json(
      { error: "Не удалось обновить сообщение." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const messageId = parseMessageId(rawId);
    if (!messageId) {
      return NextResponse.json(
        { error: "Некорректный идентификатор сообщения." },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(request.url);
    let sessionId = searchParams.get("sessionId")?.trim() || "";

    if (!sessionId) {
      try {
        const body = (await request.json()) as { sessionId?: string };
        sessionId = body.sessionId?.trim() || "";
      } catch {
        // Тело запроса может отсутствовать при DELETE с query-параметром
      }
    }

    if (sessionId.length < 4) {
      return NextResponse.json(
        { error: "Не указан sessionId." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const [deleted] = await db
      .delete(chatMessages)
      .where(
        and(
          eq(chatMessages.id, messageId),
          eq(chatMessages.sessionId, sessionId)
        )
      )
      .returning({ id: chatMessages.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "Сообщение не найдено." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (error) {
    console.error("[DELETE /api/assistant/messages/[id]]", error);
    return NextResponse.json(
      { error: "Не удалось удалить сообщение." },
      { status: 500 }
    );
  }
}
