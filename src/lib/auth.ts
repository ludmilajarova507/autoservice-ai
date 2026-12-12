import "server-only";
import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "apex_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

interface SessionPayload {
  role: "admin";
  exp: number;
}

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || "admin123";
}

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    "apex-local-dev-session-secret-change-me"
  );
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

function isHttpsRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0]?.trim() === "https";
  }
  return request.url.startsWith("https://");
}

export function verifyAdminPassword(input: string): boolean {
  return safeEqualStrings(input, getAdminPassword());
}

export function createSessionToken(): string {
  const payload: SessionPayload = {
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sigHex = createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("hex");
  return `${payloadB64}.${sigHex}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payloadB64, sigHex] = parts;
  if (!payloadB64 || !sigHex) return false;

  const expectedSig = createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("hex");

  if (!safeEqualStrings(sigHex, expectedSig)) {
    return false;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as Partial<SessionPayload>;

    if (decoded.role !== "admin" || typeof decoded.exp !== "number") {
      return false;
    }

    const nowSeconds = Math.floor(Date.now() / 1000);
    return decoded.exp > nowSeconds;
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdmin(): Promise<NextResponse | null> {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: "Требуется авторизация администратора." },
      { status: 401 }
    );
  }
  return null;
}

export function attachAdminCookie(
  response: NextResponse,
  request: Request
): NextResponse {
  response.cookies.set(ADMIN_COOKIE_NAME, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure: isHttpsRequest(request),
  });
  return response;
}

export function clearAdminCookie(
  response: NextResponse,
  request: Request
): NextResponse {
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: isHttpsRequest(request),
  });
  return response;
}
