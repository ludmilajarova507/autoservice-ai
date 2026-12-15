import "server-only";
import { createHash, createHmac, timingSafeEqual } from "crypto";

export interface TelegramWebAppUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

export interface TelegramDeliveryResult {
  ok: boolean;
  mocked?: boolean;
  reason?: string;
}

export interface BookingTelegramPayload {
  id: number;
  customerName: string;
  phone: string;
  carModel: string;
  serviceTitle: string;
  preferredDate: string;
  comment: string;
  source: string;
  telegramUserId: string;
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function isTelegramBotConfigured(): boolean {
  if (process.env.MOCK_TELEGRAM === "true") {
    return true;
  }
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() || "";
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim() || "";
  return token.length > 0 && chatId.length > 0;
}

export function verifyTelegramInitData(
  initData: string,
  overrideToken?: string
): { valid: boolean; user: TelegramWebAppUser | null; reason?: string } {
  const token = overrideToken?.trim() || process.env.TELEGRAM_BOT_TOKEN?.trim() || "";
  if (!token || !initData.trim()) {
    return { valid: false, user: null, reason: "missing_config_or_data" };
  }

  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) {
    return { valid: false, user: null, reason: "missing_hash" };
  }

  params.delete("hash");
  const dataCheckString = Array.from(params.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = createHmac("sha256", "WebAppData").update(token).digest();
  const expectedHash = createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  if (!safeEqualStrings(hash, expectedHash)) {
    return { valid: false, user: null, reason: "invalid_signature" };
  }

  const authDateRaw = params.get("auth_date");
  if (authDateRaw && process.env.MOCK_TELEGRAM !== "true") {
    const authDate = Number(authDateRaw);
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (!Number.isFinite(authDate) || nowSeconds - authDate > 86400) {
      return { valid: false, user: null, reason: "expired_auth_date" };
    }
  }

  let parsedUser: TelegramWebAppUser | null = null;
  const rawUser = params.get("user");
  if (rawUser) {
    try {
      const candidate = JSON.parse(rawUser) as Partial<TelegramWebAppUser>;
      if (typeof candidate.id === "number") {
        parsedUser = {
          id: candidate.id,
          first_name: candidate.first_name,
          last_name: candidate.last_name,
          username: candidate.username,
          language_code: candidate.language_code,
        };
      }
    } catch {
      return { valid: false, user: null, reason: "invalid_user_json" };
    }
  }

  return { valid: true, user: parsedUser };
}

export function formatBookingTelegramMessage(
  booking: BookingTelegramPayload
): string {
  const sourceLabel =
    booking.source === "telegram" ? "Telegram Mini App" : "Сайт";

  const lines = [
    `<b>Новая заявка #${booking.id} — Апекс Сервис</b>`,
    `<b>Источник:</b> ${escapeHtml(sourceLabel)}`,
    `<b>Клиент:</b> ${escapeHtml(booking.customerName)}`,
    `<b>Телефон:</b> ${escapeHtml(booking.phone)}`,
    `<b>Автомобиль:</b> ${escapeHtml(booking.carModel)}`,
    `<b>Услуга:</b> ${escapeHtml(booking.serviceTitle)}`,
    `<b>Желаемая дата:</b> ${escapeHtml(booking.preferredDate)}`,
  ];

  if (booking.comment.trim()) {
    lines.push(`<b>Комментарий:</b> ${escapeHtml(booking.comment.trim())}`);
  }
  if (booking.telegramUserId.trim()) {
    lines.push(`<b>Telegram ID:</b> ${escapeHtml(booking.telegramUserId.trim())}`);
  }

  return lines.join("\n");
}

async function callTelegramSendMessage(
  token: string,
  payload: Record<string, unknown>
): Promise<TelegramDeliveryResult> {
  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!response.ok) {
      return { ok: false, reason: `telegram_http_${response.status}` };
    }
    return { ok: true };
  } catch (error) {
    console.error("[Telegram sendMessage]", error);
    return { ok: false, reason: "telegram_network_error" };
  }
}

export async function sendBookingToTelegram(
  booking: BookingTelegramPayload
): Promise<TelegramDeliveryResult> {
  if (process.env.MOCK_TELEGRAM === "true") {
    return { ok: true, mocked: true };
  }

  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() || "";
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim() || "";
  if (!token || !chatId) {
    return { ok: false, reason: "not_configured" };
  }

  return callTelegramSendMessage(token, {
    chat_id: chatId,
    text: formatBookingTelegramMessage(booking),
    parse_mode: "HTML",
    disable_web_page_preview: true,
  });
}

export async function sendTelegramMiniAppMenu(
  chatId: number | string
): Promise<TelegramDeliveryResult> {
  if (process.env.MOCK_TELEGRAM === "true") {
    return { ok: true, mocked: true };
  }

  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() || "";
  if (!token) {
    return { ok: false, reason: "not_configured" };
  }

  const miniAppUrl = process.env.TELEGRAM_MINI_APP_URL?.trim() || "";
  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text:
      "Добро пожаловать в техцентр Апекс Сервис (Ташкент).\n" +
      "Откройте мини-приложение для просмотра прайса в сумах, консультации с ИИ-мастером и записи на сервис.",
  };

  if (miniAppUrl.startsWith("https://")) {
    payload.reply_markup = {
      inline_keyboard: [
        [
          {
            text: "Открыть Апекс Сервис",
            web_app: { url: miniAppUrl },
          },
        ],
      ],
    };
  }

  return callTelegramSendMessage(token, payload);
}
