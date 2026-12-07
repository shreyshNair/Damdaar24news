import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Run `vercel env pull .env.local --yes`.");
  return drizzle(neon(url), { schema });
}

let _db: ReturnType<typeof createDb> | null = null;

/** Lazy so `next build` doesn't crash when env vars aren't present yet. */
export function getDb() {
  if (!_db) _db = createDb();
  return _db;
}

export { schema };
