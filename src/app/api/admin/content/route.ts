import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureDatabaseReady, SETTINGS_ENTRIES, siteSettings } from "@/db";
import { getAdminSiteContent } from "@/lib/admin-service";
import { requireAdmin } from "@/lib/auth";

const textField = z.string().trim().min(1).max(1000);

const contentUpdateSchema = z.object({
  brandName: textField.optional(),
  heroEyebrow: textField.optional(),
  heroTitle: textField.optional(),
  heroSubtitle: textField.optional(),
  heroCta: textField.optional(),
  heroSecondaryCta: textField.optional(),
  phone: textField.optional(),
  address: textField.optional(),
  workingHours: textField.optional(),
  email: textField.optional(),
  aboutTitle: textField.optional(),
  aboutText: textField.optional(),
  promoTitle: textField.optional(),
  promoText: textField.optional(),
  warrantyMonths: textField.optional(),
  yearsExperience: textField.optional(),
  carsServiced: textField.optional(),
});

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json()) as unknown;
    const parsed = contentUpdateSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return NextResponse.json(
        { error: issue?.message || "Некорректные поля контента сайта." },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const db = await ensureDatabaseReady();
    const now = new Date();

    for (const entry of SETTINGS_ENTRIES) {
      const nextValue = payload[entry.field];
      if (typeof nextValue === "string") {
        await db
          .insert(siteSettings)
          .values({
            key: entry.dbKey,
            value: nextValue,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: siteSettings.key,
            set: {
              value: nextValue,
              updatedAt: now,
            },
          });
      }
    }

    const updatedContent = await getAdminSiteContent();
    return NextResponse.json({ content: updatedContent });
  } catch (error) {
    console.error("[PUT /api/admin/content]", error);
    return NextResponse.json(
      { error: "Не удалось сохранить контент сайта." },
      { status: 500 }
    );
  }
}
