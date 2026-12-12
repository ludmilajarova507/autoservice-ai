import { NextResponse } from "next/server";
import { getAdminOverviewData } from "@/lib/admin-service";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const overview = await getAdminOverviewData();
    return NextResponse.json(overview);
  } catch (error) {
    console.error("[GET /api/admin/overview]", error);
    return NextResponse.json(
      { error: "Не удалось загрузить данные админ-панели." },
      { status: 500 }
    );
  }
}
