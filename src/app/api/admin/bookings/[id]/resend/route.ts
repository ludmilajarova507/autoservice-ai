import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { bookings, ensureDatabaseReady } from "@/db";
import { mapBookingRow } from "@/lib/admin-service";
import { requireAdmin } from "@/lib/auth";
import { parsePositiveId } from "@/lib/route-utils";
import { sendBookingToTelegram } from "@/lib/telegram";

export async function POST(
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
        { error: "Некорректный идентификатор заявки." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const [existing] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, id));

    if (!existing) {
      return NextResponse.json(
        { error: "Заявка не найдена." },
        { status: 404 }
      );
    }

    const delivery = await sendBookingToTelegram(existing);
    if (!delivery.ok) {
      if (delivery.reason === "not_configured") {
        return NextResponse.json(
          {
            error:
              "Telegram-бот не настроен. Укажите TELEGRAM_BOT_TOKEN и TELEGRAM_ADMIN_CHAT_ID в .env.local.",
          },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: "Telegram API отклонил отправку уведомления." },
        { status: 502 }
      );
    }

    const [updated] = await db
      .update(bookings)
      .set({ telegramSent: true })
      .where(eq(bookings.id, id))
      .returning();

    return NextResponse.json({ booking: mapBookingRow(updated) });
  } catch (error) {
    console.error("[POST /api/admin/bookings/[id]/resend]", error);
    return NextResponse.json(
      { error: "Не удалось отправить заявку в Telegram-бот." },
      { status: 500 }
    );
  }
}
