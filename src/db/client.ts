import { PGlite } from "@electric-sql/pglite";
import { neon } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import {
  drizzle as drizzlePglite,
  type PgliteDatabase,
} from "drizzle-orm/pglite";
import {
  DEFAULT_QA_ENTRIES,
  DEFAULT_SERVICES,
} from "@/lib/default-content";
import { normalizeQuestion } from "@/lib/normalize";
import * as schema from "./schema";
import { SETTINGS_ENTRIES } from "./settings-keys";

export type AppDatabase = PgliteDatabase<typeof schema>;
export type DbDriver = "neon" | "pglite";

interface DbRuntimeState {
  db: AppDatabase | null;
  driver: DbDriver | null;
  connectionSignature: string | null;
  pgliteInstance: PGlite | null;
  initPromise: Promise<void> | null;
}

const globalForDb = globalThis as unknown as {
  __autoserviceDbState?: DbRuntimeState;
};

function getRuntimeState(): DbRuntimeState {
  if (!globalForDb.__autoserviceDbState) {
    globalForDb.__autoserviceDbState = {
      db: null,
      driver: null,
      connectionSignature: null,
      pgliteInstance: null,
      initPromise: null,
    };
  }
  return globalForDb.__autoserviceDbState;
}

function getConnectionConfig(): {
  driver: DbDriver;
  signature: string;
  databaseUrl?: string;
  pgliteDir?: string;
} {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (
    databaseUrl &&
    (databaseUrl.startsWith("postgres://") ||
      databaseUrl.startsWith("postgresql://"))
  ) {
    return {
      driver: "neon",
      signature: `neon:${databaseUrl}`,
      databaseUrl,
    };
  }

  const pgliteDir =
    process.env.PGLITE_DATA_DIR === "memory"
      ? "memory://"
      : process.env.PGLITE_DATA_DIR?.trim() || ".pglite-data";

  return {
    driver: "pglite",
    signature: `pglite:${pgliteDir}`,
    pgliteDir,
  };
}

export function getDbDriver(): DbDriver {
  return getConnectionConfig().driver;
}

export function getDb(): AppDatabase {
  const state = getRuntimeState();
  const config = getConnectionConfig();

  if (state.db && state.connectionSignature === config.signature) {
    return state.db;
  }

  if (config.driver === "neon" && config.databaseUrl) {
    const sqlClient = neon(config.databaseUrl);
    const neonDb = drizzleNeon(sqlClient, { schema });
    state.db = neonDb as unknown as AppDatabase;
    state.driver = "neon";
    state.connectionSignature = config.signature;
    state.initPromise = null;
    return state.db;
  }

  const pgliteClient =
    config.pgliteDir === "memory://"
      ? new PGlite()
      : new PGlite(config.pgliteDir);
  const pgliteDb = drizzlePglite(pgliteClient, { schema });

  state.pgliteInstance = pgliteClient;
  state.db = pgliteDb;
  state.driver = "pglite";
  state.connectionSignature = config.signature;
  state.initPromise = null;
  return state.db;
}

async function createTablesIfNeeded(db: AppDatabase): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS services (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      price_from INTEGER NOT NULL,
      duration TEXT NOT NULL,
      is_featured BOOLEAN NOT NULL DEFAULT FALSE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS qa_entries (
      id SERIAL PRIMARY KEY,
      question TEXT NOT NULL,
      normalized_question TEXT NOT NULL,
      answer TEXT NOT NULL,
      keywords TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'admin',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      hits INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id SERIAL PRIMARY KEY,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'user',
      qa_entry_id INTEGER REFERENCES qa_entries(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      car_model TEXT NOT NULL,
      service_title TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      comment TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'web',
      telegram_user_id TEXT NOT NULL DEFAULT '',
      telegram_sent BOOLEAN NOT NULL DEFAULT FALSE,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function seedDatabase(): Promise<{
  driver: DbDriver;
  settingsCount: number;
  servicesCount: number;
  qaCount: number;
}> {
  const db = getDb();
  const driver = getDbDriver();

  await createTablesIfNeeded(db);

  const existingSettings = await db.select().from(schema.siteSettings);
  const existingKeys = new Set(existingSettings.map((row) => row.key));
  const missingSettings = SETTINGS_ENTRIES.filter(
    (entry) => !existingKeys.has(entry.dbKey)
  );

  if (missingSettings.length > 0) {
    await db
      .insert(schema.siteSettings)
      .values(
        missingSettings.map((entry) => ({
          key: entry.dbKey,
          value: entry.defaultValue,
        }))
      )
      .onConflictDoNothing();
  }

  const existingServices = await db
    .select({ id: schema.services.id })
    .from(schema.services)
    .limit(1);

  if (existingServices.length === 0) {
    await db.insert(schema.services).values(
      DEFAULT_SERVICES.map((item) => ({
        title: item.title,
        category: item.category,
        description: item.description,
        priceFrom: item.priceFrom,
        duration: item.duration,
        isFeatured: item.isFeatured,
        sortOrder: item.sortOrder,
      }))
    );
  }

  const existingQa = await db
    .select({ id: schema.qaEntries.id })
    .from(schema.qaEntries)
    .limit(1);

  if (existingQa.length === 0) {
    await db.insert(schema.qaEntries).values(
      DEFAULT_QA_ENTRIES.map((item) => ({
        question: item.question,
        normalizedQuestion: normalizeQuestion(item.question),
        answer: item.answer,
        keywords: item.keywords,
        source: item.source,
        isActive: item.isActive,
        hits: item.hits,
      }))
    );
  }

  const [finalSettings, finalServices, finalQa] = await Promise.all([
    db.select({ key: schema.siteSettings.key }).from(schema.siteSettings),
    db.select({ id: schema.services.id }).from(schema.services),
    db.select({ id: schema.qaEntries.id }).from(schema.qaEntries),
  ]);

  return {
    driver,
    settingsCount: finalSettings.length,
    servicesCount: finalServices.length,
    qaCount: finalQa.length,
  };
}

export async function ensureDatabaseReady(): Promise<AppDatabase> {
  const db = getDb();
  const state = getRuntimeState();

  if (!state.initPromise) {
    state.initPromise = seedDatabase()
      .then(() => undefined)
      .catch((error) => {
        state.initPromise = null;
        throw error;
      });
  }

  await state.initPromise;
  return db;
}
