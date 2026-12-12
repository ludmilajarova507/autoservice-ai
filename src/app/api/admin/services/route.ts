import { asc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureDatabaseReady, services } from "@/db";
import { mapServiceRow } from "@/lib/admin-service";
import { requireAdmin } from "@/lib/auth";

const createServiceSchema = z.object({
  title: z.string().trim().min(2, "Укажите название услуги").max(200),
  category: z.string().trim().min(2, "Укажите категорию").max(100),
  description: z.string().trim().min(4, "Укажите описание услуги").max(2000),
  priceFrom: z.coerce
    .number()
    .int("Цена в сумах должна быть целым числом")
    .min(0)
    .max(500_000_000),
  duration: z.string().trim().min(1, "Укажите длительность").max(80),
  isFeatured: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().min(0).max(10_000).optional().default(0),
});

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const db = await ensureDatabaseReady();
    const rows = await db
      .select()
      .from(services)
      .orderBy(asc(services.sortOrder), asc(services.id));
    return NextResponse.json({ services: rows.map(mapServiceRow) });
  } catch (error) {
    console.error("[GET /api/admin/services]", error);
    return NextResponse.json(
      { error: "Не удалось загрузить список услуг." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json()) as unknown;
    const parsed = createServiceSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return NextResponse.json(
        { error: issue?.message || "Некорректные данные услуги." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const now = new Date();
    const [inserted] = await db
      .insert(services)
      .values({
        title: parsed.data.title,
        category: parsed.data.category,
        description: parsed.data.description,
        priceFrom: parsed.data.priceFrom,
        duration: parsed.data.duration,
        isFeatured: parsed.data.isFeatured,
        sortOrder: parsed.data.sortOrder,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return NextResponse.json(
      { service: mapServiceRow(inserted) },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/admin/services]", error);
    return NextResponse.json(
      { error: "Не удалось добавить услугу." },
      { status: 500 }
    );
  }
}
