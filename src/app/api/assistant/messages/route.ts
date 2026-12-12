import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { chatMessages, ensureDatabaseReady } from "@/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId")?.trim() || "";

    if (sessionId.length < 4) {
      return NextResponse.json(
        { error: "Не указан корректный sessionId." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const rows = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(asc(chatMessages.id));

    return NextResponse.json(
      {
        messages: rows.map((row) => ({
          id: row.id,
          sessionId: row.sessionId,
          role: row.role === "assistant" ? "assistant" : "user",
          content: row.content,
          source:
            row.source === "database" || row.source === "ai"
              ? row.source
              : "user",
          qaEntryId: row.qaEntryId ?? null,
          createdAt: row.createdAt.toISOString(),
        })),
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("[GET /api/assistant/messages]", error);
    return NextResponse.json(
      { error: "Не удалось загрузить историю сообщений." },
      { status: 500 }
    );
  }
}
