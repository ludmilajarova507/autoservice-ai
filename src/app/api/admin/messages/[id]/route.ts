import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { chatMessages, ensureDatabaseReady } from "@/db";
import { mapChatMessageRow } from "@/lib/admin-service";
import { requireAdmin } from "@/lib/auth";
import { parsePositiveId } from "@/lib/route-utils";

const patchAdminMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Текст сообщения не может быть пустым")
    .max(4000),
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
        { error: "Некорректный идентификатор сообщения." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = patchAdminMessageSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return NextResponse.json(
        { error: issue?.message || "Некорректный текст сообщения." },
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
      .where(eq(chatMessages.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Сообщение не найдено." },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: mapChatMessageRow(updated) });
  } catch (error) {
    console.error("[PATCH /api/admin/messages/[id]]", error);
    return NextResponse.json(
      { error: "Не удалось обновить сообщение." },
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
        { error: "Некорректный идентификатор сообщения." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const [deleted] = await db
      .delete(chatMessages)
      .where(eq(chatMessages.id, id))
      .returning({ id: chatMessages.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "Сообщение не найдено." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (error) {
    console.error("[DELETE /api/admin/messages/[id]]", error);
    return NextResponse.json(
      { error: "Не удалось удалить сообщение." },
      { status: 500 }
    );
  }
}
