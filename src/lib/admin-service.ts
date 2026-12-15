import "server-only";
import { asc, desc } from "drizzle-orm";
import {
  bookings,
  chatMessages,
  ensureDatabaseReady,
  qaEntries,
  services,
  SETTINGS_ENTRIES,
  siteSettings,
  type BookingRow,
  type ChatMessageRow,
  type QaEntryRow,
  type ServiceRow,
} from "@/db";
import type {
  AdminOverviewData,
  BookingItem,
  BookingStatus,
} from "./admin-types";
import {
  DEFAULT_SITE_CONTENT,
  type ChatMessageItem,
  type QaItem,
  type ServiceItem,
  type SiteContent,
} from "./default-content";
import { isTelegramBotConfigured } from "./telegram";

export function mapServiceRow(row: ServiceRow): ServiceItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description,
    priceFrom: row.priceFrom,
    duration: row.duration,
    isFeatured: row.isFeatured,
    sortOrder: row.sortOrder,
  };
}

export function mapQaRow(row: QaEntryRow): QaItem {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    keywords: row.keywords,
    source: row.source === "ai" ? "ai" : "admin",
    isActive: row.isActive,
    hits: row.hits,
  };
}

export function mapChatMessageRow(row: ChatMessageRow): ChatMessageItem {
  return {
    id: row.id,
    sessionId: row.sessionId,
    role: row.role === "assistant" ? "assistant" : "user",
    content: row.content,
    source:
      row.source === "database" || row.source === "ai" ? row.source : "user",
    qaEntryId: row.qaEntryId ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

export function mapBookingRow(row: BookingRow): BookingItem {
  const status: BookingStatus =
    row.status === "in_progress" || row.status === "done" ? row.status : "new";

  return {
    id: row.id,
    customerName: row.customerName,
    phone: row.phone,
    carModel: row.carModel,
    serviceTitle: row.serviceTitle,
    preferredDate: row.preferredDate,
    comment: row.comment,
    source: row.source === "telegram" ? "telegram" : "web",
    telegramUserId: row.telegramUserId,
    telegramSent: row.telegramSent,
    status,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getAdminSiteContent(): Promise<SiteContent> {
  const db = await ensureDatabaseReady();
  const settingRows = await db.select().from(siteSettings);
  const settingsMap = new Map(settingRows.map((row) => [row.key, row.value]));
  const content: SiteContent = { ...DEFAULT_SITE_CONTENT };
  for (const entry of SETTINGS_ENTRIES) {
    const dbVal = settingsMap.get(entry.dbKey);
    if (typeof dbVal === "string" && dbVal.length > 0) {
      content[entry.field] = dbVal;
    }
  }
  return content;
}

export async function getAdminOverviewData(): Promise<AdminOverviewData> {
  const db = await ensureDatabaseReady();

  const [settingRows, serviceRows, qaRows, messageRows, bookingRows] =
    await Promise.all([
      db.select().from(siteSettings),
      db
        .select()
        .from(services)
        .orderBy(asc(services.sortOrder), asc(services.id)),
      db
        .select()
        .from(qaEntries)
        .orderBy(desc(qaEntries.updatedAt), desc(qaEntries.id)),
      db
        .select()
        .from(chatMessages)
        .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
        .limit(300),
      db
        .select()
        .from(bookings)
        .orderBy(desc(bookings.createdAt), desc(bookings.id)),
    ]);

  const settingsMap = new Map(settingRows.map((row) => [row.key, row.value]));
  const content: SiteContent = { ...DEFAULT_SITE_CONTENT };
  for (const entry of SETTINGS_ENTRIES) {
    const dbVal = settingsMap.get(entry.dbKey);
    if (typeof dbVal === "string" && dbVal.length > 0) {
      content[entry.field] = dbVal;
    }
  }

  const mappedServices = serviceRows.map(mapServiceRow);
  const mappedQa = qaRows.map(mapQaRow);
  const mappedMessages = messageRows.map(mapChatMessageRow);
  const mappedBookings = bookingRows.map(mapBookingRow);

  return {
    content,
    services: mappedServices,
    qaEntries: mappedQa,
    messages: mappedMessages,
    bookings: mappedBookings,
    stats: {
      totalQa: mappedQa.length,
      aiQa: mappedQa.filter((q) => q.source === "ai").length,
      totalMessages: mappedMessages.length,
      totalServices: mappedServices.length,
      newBookings: mappedBookings.filter((b) => b.status === "new").length,
      totalBookings: mappedBookings.length,
    },
    telegramConfigured: isTelegramBotConfigured(),
  };
}
