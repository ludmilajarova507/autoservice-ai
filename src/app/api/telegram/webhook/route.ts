import { NextResponse } from "next/server";
import { sendTelegramMiniAppMenu } from "@/lib/telegram";

interface TelegramUpdate {
  message?: {
    text?: string;
    chat?: {
      id?: number;
    };
  };
}

export async function POST(request: Request) {
  try {
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() || "";
    if (expectedSecret) {
      const providedSecret =
        request.headers.get("x-telegram-bot-api-secret-token") || "";
      if (providedSecret !== expectedSecret) {
        return NextResponse.json(
          { ok: false, error: "Неверный секретный токен webhook." },
          { status: 401 }
        );
      }
    }

    const update = (await request.json()) as TelegramUpdate;
    const text = update.message?.text?.trim() || "";
    const chatId = update.message?.chat?.id;

    if (
      typeof chatId === "number" &&
      (text.startsWith("/start") || text.startsWith("/app"))
    ) {
      const delivery = await sendTelegramMiniAppMenu(chatId);
      return NextResponse.json({
        ok: true,
        handled: "start",
        delivery,
      });
    }

    return NextResponse.json({
      ok: true,
      handled: "ignored",
    });
  } catch (error) {
    console.error("[POST /api/telegram/webhook]", error);
    return NextResponse.json(
      { ok: false, error: "Ошибка обработки webhook." },
      { status: 500 }
    );
  }
}
