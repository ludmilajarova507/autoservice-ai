import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { bookings, ensureDatabaseReady } from "@/db";
import { mapBookingRow } from "@/lib/admin-service";
import { requireAdmin } from "@/lib/auth";
import { parsePositiveId } from "@/lib/route-utils";

const patchBookingSchema = z.object({
  status: z.enum(["new", "in_progress", "done"]),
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
        { error: "Некорректный идентификатор заявки." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = patchBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректный статус заявки." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const [updated] = await db
      .update(bookings)
      .set({ status: parsed.data.status })
      .where(eq(bookings.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Заявка не найдена." },
        { status: 404 }
      );
    }

    return NextResponse.json({ booking: mapBookingRow(updated) });
  } catch (error) {
    console.error("[PATCH /api/admin/bookings/[id]]", error);
    return NextResponse.json(
      { error: "Не удалось обновить статус заявки." },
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
        { error: "Некорректный идентификатор заявки." },
        { status: 400 }
      );
    }

    const db = await ensureDatabaseReady();
    const [deleted] = await db
      .delete(bookings)
      .where(eq(bookings.id, id))
      .returning({ id: bookings.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "Заявка не найдена." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (error) {
    console.error("[DELETE /api/admin/bookings/[id]]", error);
    return NextResponse.json(
      { error: "Не удалось удалить заявку." },
      { status: 500 }
    );
  }
}
