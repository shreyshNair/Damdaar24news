import "server-only";
import { del } from "@vercel/blob";
import { inArray, lt, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

/**
 * Rolling storage for the demo: stories older than RETENTION_DAYS are removed
 * (with their uploaded photos/videos) every time a story is saved, so the
 * database and Blob store never grow past a few days of content.
 */
export const RETENTION_DAYS = Math.max(1, Number(process.env.RETENTION_DAYS ?? 3) || 3);

const isBlobUrl = (u: string | null) => !!u && /\.blob\.vercel-storage\.com\//.test(u);

export async function deleteArticleFiles(rows: { mediaUrl: string; posterUrl: string | null }[]) {
  const urls = rows.flatMap((r) => [r.mediaUrl, r.posterUrl]).filter(isBlobUrl) as string[];
  if (urls.length) {
    // A failed file delete must not block removing the story itself.
    await del(urls).catch((e) => console.error("blob delete failed", e));
  }
}

export async function pruneOldArticles() {
  const db = getDb();
  const cutoff = new Date(Date.now() - RETENTION_DAYS * 86_400_000);
  const old = await db
    .select({ id: schema.articles.id, mediaUrl: schema.articles.mediaUrl, posterUrl: schema.articles.posterUrl })
    .from(schema.articles)
    .where(lt(sql`coalesce(${schema.articles.publishedAt}, ${schema.articles.createdAt})`, cutoff));
  if (!old.length) return 0;
  await deleteArticleFiles(old);
  await db.delete(schema.articles).where(
    inArray(
      schema.articles.id,
      old.map((o) => o.id),
    ),
  );
  return old.length;
}
