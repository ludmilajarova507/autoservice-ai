import { NextResponse } from "next/server";
import { clearAdminCookie } from "@/lib/auth";

export async function POST(request: Request) {
  const response = NextResponse.json({ authenticated: false });
  return clearAdminCookie(response, request);
}
