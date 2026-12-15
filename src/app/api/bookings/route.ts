import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { bookings, ensureDatabaseReady } from "@/db";
import { formatUzPhone, isValidUzPhone } from "@/lib/default-content";
import { sendBookingToTelegram, verifyTelegramInitData } from "@/lib/telegram";

const createBookingSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Укажите ваше имя (минимум 2 символа)")
    .max(120),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => isValidUzPhone(val),
      "Введите номер телефона в формате Узбекистана: +998 90 123-45-67"
    ),
  carModel: z
    .string()
    .trim()
    .min(2, "Укажите марку и модель автомобиля")
    .max(140),
  serviceTitle: z.string().trim().min(2, "Выберите услугу").max(200),
  preferredDate: z
    .string()
    .trim()
    .min(4, "Выберите желаемую дату визита")
    .max(40),
  comment: z.string().trim().max(1000).optional().default(""),
  source: z.enum(["web", "telegram"]).optional().default("web"),
  telegramUserId: z.string().trim().max(80).optional().default(""),
  telegramInitData: z.string().max(4096).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Проверьте корректность полей формы." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const normalizedPhone = formatUzPhone(parsed.data.phone);

    let resolvedSource: "web" | "telegram" = parsed.data.source;
    let resolvedTelegramUserId = parsed.data.telegramUserId;

    if (parsed.data.telegramInitData.trim()) {
      const verified = verifyTelegramInitData(parsed.data.telegramInitData);
      if (verified.valid && verified.user) {
        resolvedSource = "telegram";
        resolvedTelegramUserId = String(verified.user.id);
      }
    }

    const [created] = await db
      .insert(bookings)
      .values({
        customerName: parsed.data.customerName,
        phone: normalizedPhone,
        carModel: parsed.data.carModel,
        serviceTitle: parsed.data.serviceTitle,
        preferredDate: parsed.data.preferredDate,
        comment: parsed.data.comment,
        source: resolvedSource,
        telegramUserId: resolvedTelegramUserId,
        telegramSent: false,
        status: "new",
      })
      .returning();

    const delivery = await sendBookingToTelegram(created);
    let finalRow = created;

    if (delivery.ok) {
      const [updated] = await db
        .update(bookings)
        .set({ telegramSent: true })
        .where(eq(bookings.id, created.id))
        .returning();
      if (updated) {
        finalRow = updated;
      }
    }

    return NextResponse.json(
      {
        booking: {
          ...finalRow,
          createdAt: finalRow.createdAt.toISOString(),
        },
        telegramDelivery: delivery,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/bookings]", error);
    return NextResponse.json(
      { error: "Не удалось сохранить заявку. Попробуйте ещё раз." },
      { status: 500 }
    );
  }
}
