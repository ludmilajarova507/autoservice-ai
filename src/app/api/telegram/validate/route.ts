import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyTelegramInitData } from "@/lib/telegram";

const validateSchema = z.object({
  initData: z.string().min(1, "Отсутствуют данные Telegram WebApp."),
});

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = validateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          valid: false,
          error: parsed.error.issues[0]?.message || "Некорректные данные.",
        },
        { status: 400 }
      );
    }

    const result = verifyTelegramInitData(parsed.data.initData);
    if (!result.valid) {
      return NextResponse.json(
        {
          valid: false,
          error: "Недействительная подпись Telegram WebApp.",
          reason: result.reason,
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      valid: true,
      user: result.user,
    });
  } catch (error) {
    console.error("[POST /api/telegram/validate]", error);
    return NextResponse.json(
      { valid: false, error: "Не удалось проверить подпись Telegram WebApp." },
      { status: 500 }
    );
  }
}
