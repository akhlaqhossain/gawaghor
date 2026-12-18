import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "gawaghor_admin";

function getSecret() {
  return process.env.ADMIN_PASSWORD || "gawaghor123";
}

export function createSessionToken(): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update("gawaghor-admin-session")
    .digest("hex");
}

export function verifyPassword(input: string): boolean {
  return input === getSecret();
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  return token === createSessionToken();
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;