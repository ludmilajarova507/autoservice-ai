import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/lib/content-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicSiteData();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[GET /api/content]", error);
    return NextResponse.json(
      { error: "Не удалось загрузить данные сайта." },
      { status: 500 }
    );
  }
}
