import crypto from "crypto";
import { cookies } from "next/headers";

const SESSION_COOKIE_NAME = "vericert_admin_session";

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "local-dev-vericert-secret-change-in-prod";
}

export function signCertificateCode(code: string): string {
  const normalized = code.trim().toUpperCase();
  const hmac = crypto.createHmac("sha256", getSecret());
  hmac.update(`cert:${normalized}`);
  return hmac.digest("base64url").slice(0, 16);
}

export function verifyCertificateToken(code: string, token: string | null | undefined): boolean {
  if (!token) return false;
  const expected = signCertificateCode(code);
  const tokenBuf = Buffer.from(token.trim(), "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (tokenBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(tokenBuf, expectedBuf);
}

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "admin123";
}

export function isUsingDefaultPassword(): boolean {
  return !process.env.ADMIN_PASSWORD;
}

function signToken(payload: string): string {
  const hmac = crypto.createHmac("sha256", getSecret());
  hmac.update(payload);
  return `${payload}.${hmac.digest("hex")}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  const expected = signToken(payload).split(".")[1];
  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  const expiresAt = Number(payload);
  if (Number.isNaN(expiresAt) || Date.now() > expiresAt) return false;
  return true;
}

export async function createAdminSession(): Promise<void> {
  const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const token = signToken(String(expiresAt));
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.VERCEL === "1",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return false;
  return verifyToken(token);
}
