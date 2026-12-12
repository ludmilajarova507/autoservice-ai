import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { chatMessages, ensureDatabaseReady } from "@/db";
import { mapChatMessageRow } from "@/lib/admin-service";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const db = await ensureDatabaseReady();
    const rows = await db
      .select()
      .from(chatMessages)
      .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
      .limit(300);
    return NextResponse.json({ messages: rows.map(mapChatMessageRow) });
  } catch (error) {
    console.error("[GET /api/admin/messages]", error);
    return NextResponse.json(
      { error: "Не удалось загрузить историю сообщений." },
      { status: 500 }
    );
  }
}
