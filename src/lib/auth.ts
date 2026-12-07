import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb, schema } from "@/db";

export { hashPassword, verifyPassword } from "./password";

export const SESSION_COOKIE = "d24_session";
const SESSION_DAYS = 7;

/* ---------- sessions ---------- */

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  const db = getDb();
  await db.insert(schema.sessions).values({ id: sha256(token), userId, expiresAt });
  // Opportunistic cleanup of expired sessions.
  await db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, new Date()));

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await getDb().delete(schema.sessions).where(eq(schema.sessions.id, sha256(token)));
  jar.delete(SESSION_COOKIE);
}

export type SessionUser = Pick<schema.UserRow, "id" | "name" | "email" | "role">;

/** Current user, or null. Deduped per request. */
export const getUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await getDb()
    .select({
      id: schema.users.id,
      name: schema.users.name,
      email: schema.users.email,
      role: schema.users.role,
    })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(
      and(
        eq(schema.sessions.id, sha256(token)),
        gt(schema.sessions.expiresAt, new Date()),
        eq(schema.users.active, true),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
});

/** Use at the top of every admin page and server action. */
export async function requireUser(role?: "admin") {
  const user = await getUser();
  if (!user) redirect("/admin/login");
  if (role && user.role !== role) redirect("/admin");
  return user;
}

/* ---------- brute-force protection ---------- */

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60_000;

/** Returns false when this email+IP has failed too often in the last 15 minutes. */
export async function checkLoginAllowed(key: string) {
  const [row] = await getDb()
    .select()
    .from(schema.loginAttempts)
    .where(eq(schema.loginAttempts.key, key))
    .limit(1);
  if (!row) return true;
  if (Date.now() - row.windowStart.getTime() > WINDOW_MS) return true;
  return row.count < MAX_ATTEMPTS;
}

export async function recordLoginFailure(key: string) {
  const db = getDb();
  const [row] = await db.select().from(schema.loginAttempts).where(eq(schema.loginAttempts.key, key)).limit(1);
  if (!row || Date.now() - row.windowStart.getTime() > WINDOW_MS) {
    await db
      .insert(schema.loginAttempts)
      .values({ key, count: 1, windowStart: new Date() })
      .onConflictDoUpdate({ target: schema.loginAttempts.key, set: { count: 1, windowStart: new Date() } });
  } else {
    await db
      .update(schema.loginAttempts)
      .set({ count: row.count + 1 })
      .where(eq(schema.loginAttempts.key, key));
  }
}

export async function clearLoginFailures(key: string) {
  await getDb().delete(schema.loginAttempts).where(eq(schema.loginAttempts.key, key));
}
