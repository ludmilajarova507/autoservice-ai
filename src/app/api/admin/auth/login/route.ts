import { NextResponse } from "next/server";
import { z } from "zod";
import { attachAdminCookie, verifyAdminPassword } from "@/lib/auth";

const loginSchema = z.object({
  password: z.string().min(1, "Введите пароль администратора."),
});

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Укажите пароль." },
        { status: 400 }
      );
    }

    if (!verifyAdminPassword(parsed.data.password)) {
      return NextResponse.json(
        { error: "Неверный пароль администратора." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ authenticated: true });
    return attachAdminCookie(response, request);
  } catch (error) {
    console.error("[POST /api/admin/auth/login]", error);
    return NextResponse.json(
      { error: "Не удалось выполнить вход." },
      { status: 500 }
    );
  }
}
