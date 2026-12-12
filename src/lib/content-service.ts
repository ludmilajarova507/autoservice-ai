import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import {
  ensureDatabaseReady,
  getDbDriver,
  qaEntries,
  services,
  SETTINGS_ENTRIES,
  siteSettings,
  type DbDriver,
} from "@/db";
import {
  DEFAULT_SITE_CONTENT,
  type QaItem,
  type ServiceItem,
  type SiteContent,
} from "./default-content";

export interface PublicSiteData {
  content: SiteContent;
  services: ServiceItem[];
  qaEntries: QaItem[];
  dbDriver: DbDriver;
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const db = await ensureDatabaseReady();

  const [settingRows, serviceRows, qaRows] = await Promise.all([
    db.select().from(siteSettings),
    db
      .select()
      .from(services)
      .orderBy(asc(services.sortOrder), asc(services.id)),
    db
      .select()
      .from(qaEntries)
      .where(eq(qaEntries.isActive, true))
      .orderBy(desc(qaEntries.hits), asc(qaEntries.id)),
  ]);

  const settingsMap = new Map(settingRows.map((row) => [row.key, row.value]));
  const content: SiteContent = { ...DEFAULT_SITE_CONTENT };
  for (const entry of SETTINGS_ENTRIES) {
    const dbVal = settingsMap.get(entry.dbKey);
    if (typeof dbVal === "string" && dbVal.length > 0) {
      content[entry.field] = dbVal;
    }
  }

  const mappedServices: ServiceItem[] = serviceRows.map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description,
    priceFrom: row.priceFrom,
    duration: row.duration,
    isFeatured: row.isFeatured,
    sortOrder: row.sortOrder,
  }));

  const mappedQa: QaItem[] = qaRows.map((row) => ({
    id: row.id,
    question: row.question,
    answer: row.answer,
    keywords: row.keywords,
    source: row.source === "ai" ? "ai" : "admin",
    isActive: row.isActive,
    hits: row.hits,
  }));

  return {
    content,
    services: mappedServices,
    qaEntries: mappedQa,
    dbDriver: getDbDriver(),
  };
}
