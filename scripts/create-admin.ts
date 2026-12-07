/**
 * Creates (or resets the password of) an admin account.
 *   npm run create-admin
 * Prompts for name, email and password so nothing ends up in shell history.
 */
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../src/db/schema";
import { hashPassword } from "../src/lib/password";

let muted = false;
const out = new Writable({
  write(chunk, _enc, cb) {
    if (!muted) process.stdout.write(chunk);
    cb();
  },
});
const rl = createInterface({ input: process.stdin, output: out, terminal: true });

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL missing. Run: vercel env pull .env.local --yes");
  const db = drizzle(neon(process.env.DATABASE_URL), { schema });

  const name = (await rl.question("नाम / Name: ")).trim();
  const email = (await rl.question("ईमेल / Email: ")).trim().toLowerCase();
  process.stdout.write("पासवर्ड / Password (min 10 chars, hidden): ");
  muted = true;
  const password = await rl.question("");
  muted = false;
  process.stdout.write("\n");
  rl.close();

  if (!name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 10) {
    throw new Error("Name, a valid email and a password of 10+ characters are required.");
  }

  const passwordHash = await hashPassword(password);
  await db
    .insert(schema.users)
    .values({ name, email, passwordHash, role: "admin" })
    .onConflictDoUpdate({ target: schema.users.email, set: { name, passwordHash, role: "admin", active: true } });
  console.log(`Admin ready: ${email}`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
