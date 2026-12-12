import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureDatabaseReady, services } from "@/db";
import { mapServiceRow } from "@/lib/admin-service";
import { requireAdmin } from "@/lib/auth";
import { parsePositiveId } from "@/lib/route-utils";

const patchServiceSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  category: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().min(4).max(2000).optional(),
  priceFrom: z.coerce.number().int().min(0).max(500_000_000).optional(),
  duration: z.string().trim().min(1).max(80).optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(10_000).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id: rawId } = await context.params;
    const id = parsePositiveId(rawId);
    if (!id) {
      return NextResponse.json(
        { error: "Некорректный идентификатор услуги." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = patchServiceSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return NextResponse.json(
        { error: issue?.message || "Некорректные данные услуги." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const [updated] = await db
      .update(services)
      .set({
        ...parsed.data,
        updatedAt: new Date(),
      })
      .where(eq(services.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Услуга не найдена." },
        { status: 404 }
      );
    }

    return NextResponse.json({ service: mapServiceRow(updated) });
  } catch (error) {
    console.error("[PATCH /api/admin/services/[id]]", error);
    return NextResponse.json(
      { error: "Не удалось обновить услугу." },
      { status: 500 }
    );
  }
}

export async function DELETE(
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
        { error: "Некорректный идентификатор услуги." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const [deleted] = await db
      .delete(services)
      .where(eq(services.id, id))
      .returning({ id: services.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "Услуга не найдена." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (error) {
    console.error("[DELETE /api/admin/services/[id]]", error);
    return NextResponse.json(
      { error: "Не удалось удалить услугу." },
      { status: 500 }
    );
  }
}
