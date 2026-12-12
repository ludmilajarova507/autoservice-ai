import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { bookings, ensureDatabaseReady } from "@/db";
import { mapBookingRow } from "@/lib/admin-service";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const db = await ensureDatabaseReady();
    const rows = await db
      .select()
      .from(bookings)
      .orderBy(desc(bookings.createdAt), desc(bookings.id));
    return NextResponse.json({ bookings: rows.map(mapBookingRow) });
  } catch (error) {
    console.error("[GET /api/admin/bookings]", error);
    return NextResponse.json(
      { error: "Не удалось загрузить заявки." },
      { status: 500 }
    );
  }
}
