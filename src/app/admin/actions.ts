"use server";

import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb, schema } from "@/db";
import {
  checkLoginAllowed,
  clearLoginFailures,
  createSession,
  destroySession,
  hashPassword,
  recordLoginFailure,
  requireUser,
  verifyPassword,
} from "@/lib/auth";
import { CATEGORIES } from "@/lib/categories";
import { deleteArticleFiles, pruneOldArticles } from "@/lib/retention";

export type FormState = { error?: string; ok?: string } | undefined;

/* ---------------- login ---------------- */

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "ईमेल और पासवर्ड भरें।" };
  const { email, password } = parsed.data;

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  const key = `${email}|${ip}`;
  if (!(await checkLoginAllowed(key))) {
    return { error: "बहुत ज़्यादा गलत कोशिशें। 15 मिनट बाद फिर कोशिश करें।" };
  }

  const [user] = await getDb().select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  // Always run a hash check so response time doesn't reveal whether the email exists.
  const ok = user
    ? await verifyPassword(password, user.passwordHash)
    : await verifyPassword(password, "scrypt$AAAAAAAAAAAAAAAAAAAAAA==$" + "A".repeat(86));
  if (!user || !ok || !user.active) {
    await recordLoginFailure(key);
    return { error: "ईमेल या पासवर्ड गलत है।" };
  }

  await clearLoginFailures(key);
  await createSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ---------------- articles ---------------- */

const categorySlugs = CATEGORIES.map((c) => c.slug) as [string, ...string[]];
const lines = (v: FormDataEntryValue | null, max: number) =>
  String(v ?? "")
    .split(/\r?\n|,/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, max);

const blobUrl = z
  .string()
  .url()
  .refine((u) => /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\//.test(u), "अपलोड की गई फ़ाइल मान्य नहीं है।");

const articleSchema = z
  .object({
    id: z.string().uuid().optional(),
    title: z.string().trim().min(8, "शीर्षक कम से कम 8 अक्षर का हो।").max(200),
    summary: z.string().trim().min(10, "सारांश लिखें।").max(400),
    category: z.enum(categorySlugs, { error: "श्रेणी चुनें।" }),
    body: z.string().trim().min(20, "खबर का पूरा टेक्स्ट लिखें।").max(20_000),
    highlights: z.array(z.string().max(160)).max(6),
    tags: z.array(z.string().max(40)).max(8),
    mediaType: z.enum(["image", "video", "youtube"]),
    mediaUrl: z.string().min(1, "फोटो या वीडियो जोड़ें।"),
    posterUrl: z.string().optional(),
    mediaAlt: z.string().trim().min(3, "फोटो का विवरण लिखें।").max(200),
    location: z.string().trim().max(80).optional(),
    byline: z.string().trim().max(80).optional(),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .max(80)
      .regex(/^[a-z0-9-]*$/, "URL में सिर्फ़ अंग्रेज़ी अक्षर, अंक और - इस्तेमाल करें।")
      .optional(),
    isBreaking: z.boolean(),
    isLive: z.boolean(),
    intent: z.enum(["draft", "publish"]),
  })
  .superRefine((v, ctx) => {
    if (v.mediaType === "youtube" && !/^[A-Za-z0-9_-]{11}$/.test(v.mediaUrl)) {
      ctx.addIssue({ code: "custom", path: ["mediaUrl"], message: "YouTube लिंक सही नहीं है।" });
    }
    if (v.mediaType !== "youtube" && !blobUrl.safeParse(v.mediaUrl).success) {
      ctx.addIssue({ code: "custom", path: ["mediaUrl"], message: "फोटो/वीडियो दोबारा अपलोड करें।" });
    }
    if (v.posterUrl && !blobUrl.safeParse(v.posterUrl).success) {
      ctx.addIssue({ code: "custom", path: ["posterUrl"], message: "थंबनेल दोबारा अपलोड करें।" });
    }
  });

function newSlug(hint?: string) {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = randomBytes(3).toString("hex");
  const base = (hint ?? "").replace(/-+/g, "-").replace(/^-|-$/g, "");
  return base ? `${base}-${rand}` : `khabar-${d}-${rand}`;
}

export async function saveArticle(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();

  const parsed = articleSchema.safeParse({
    id: form.get("id") || undefined,
    title: form.get("title"),
    summary: form.get("summary"),
    category: form.get("category"),
    body: form.get("body"),
    highlights: lines(form.get("highlights"), 6),
    tags: lines(form.get("tags"), 8),
    mediaType: form.get("mediaType"),
    mediaUrl: form.get("mediaUrl"),
    posterUrl: form.get("posterUrl") || undefined,
    mediaAlt: form.get("mediaAlt"),
    location: form.get("location") || undefined,
    byline: form.get("byline") || undefined,
    slug: form.get("slug") || undefined,
    isBreaking: form.get("isBreaking") === "on",
    isLive: form.get("isLive") === "on",
    intent: form.get("intent"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "फ़ॉर्म में गलती है।" };
  const v = parsed.data;
  const db = getDb();

  const publish = v.intent === "publish";
  const values = {
    title: v.title,
    summary: v.summary,
    category: v.category,
    body: v.body,
    highlights: v.highlights,
    tags: v.tags,
    mediaType: v.mediaType,
    mediaUrl: v.mediaUrl,
    posterUrl: v.posterUrl ?? null,
    mediaAlt: v.mediaAlt,
    location: v.location ?? null,
    byline: v.byline || user.name,
    isBreaking: v.isBreaking,
    isLive: v.isLive,
    status: publish ? ("published" as const) : ("draft" as const),
    updatedAt: new Date(),
  };

  if (v.id) {
    const [existing] = await db.select().from(schema.articles).where(eq(schema.articles.id, v.id)).limit(1);
    if (!existing) return { error: "यह खबर अब मौजूद नहीं है।" };
    if (user.role !== "admin" && existing.authorId !== user.id) {
      return { error: "आप सिर्फ़ अपनी खबरें बदल सकते हैं।" };
    }
    // Remove replaced uploads so the Blob store doesn't fill up.
    const replaced = [existing.mediaUrl, existing.posterUrl].filter(
      (u) => u && u !== values.mediaUrl && u !== values.posterUrl,
    ) as string[];
    if (replaced.length) await deleteArticleFiles(replaced.map((u) => ({ mediaUrl: u, posterUrl: null })));

    await db
      .update(schema.articles)
      .set({
        ...values,
        publishedAt: publish ? (existing.publishedAt ?? new Date()) : existing.publishedAt,
      })
      .where(eq(schema.articles.id, v.id));
  } else {
    await db.insert(schema.articles).values({
      ...values,
      slug: newSlug(v.slug),
      authorId: user.id,
      publishedAt: publish ? new Date() : null,
    });
  }

  await pruneOldArticles();
  updateTag("news");
  redirect(`/admin?saved=${publish ? "published" : "draft"}`);
}

export async function deleteArticle(form: FormData) {
  const user = await requireUser();
  const id = z.string().uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const db = getDb();
  const where =
    user.role === "admin"
      ? eq(schema.articles.id, id.data)
      : and(eq(schema.articles.id, id.data), eq(schema.articles.authorId, user.id));
  const rows = await db.delete(schema.articles).where(where).returning();
  await deleteArticleFiles(rows);
  updateTag("news");
}

/** Admin only: wipe every story and uploaded file to start the day fresh. */
export async function resetAll(_: FormState, form: FormData): Promise<FormState> {
  await requireUser("admin");
  if (form.get("confirm") !== "RESET") return { error: "पुष्टि के लिए RESET लिखें।" };
  const db = getDb();
  const rows = await db.delete(schema.articles).returning();
  await deleteArticleFiles(rows);
  updateTag("news");
  return { ok: `${rows.length} खबरें हटा दी गईं।` };
}

/* ---------------- users ---------------- */

const userSchema = z.object({
  name: z.string().trim().min(2, "नाम लिखें।").max(80),
  email: z.string().trim().toLowerCase().email("ईमेल सही नहीं है।").max(200),
  password: z.string().min(10, "पासवर्ड कम से कम 10 अक्षर का हो।").max(200),
  role: z.enum(["admin", "reporter"]),
});

export async function createUser(_: FormState, form: FormData): Promise<FormState> {
  await requireUser("admin");
  const parsed = userSchema.safeParse({
    name: form.get("name"),
    email: form.get("email"),
    password: form.get("password"),
    role: form.get("role"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const v = parsed.data;
  try {
    await getDb()
      .insert(schema.users)
      .values({ name: v.name, email: v.email, role: v.role, passwordHash: await hashPassword(v.password) });
  } catch {
    return { error: "इस ईमेल से पहले ही खाता बना है।" };
  }
  updateTag("users");
  return { ok: `${v.name} का खाता बन गया।` };
}

export async function toggleUser(form: FormData) {
  const me = await requireUser("admin");
  const id = z.string().uuid().safeParse(form.get("id"));
  if (!id.success || id.data === me.id) return; // can't lock yourself out
  const db = getDb();
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, id.data)).limit(1);
  if (!u) return;
  await db.update(schema.users).set({ active: !u.active }).where(eq(schema.users.id, u.id));
  // Deactivating ends their sessions immediately.
  if (u.active) await db.delete(schema.sessions).where(eq(schema.sessions.userId, u.id));
  updateTag("users");
}
