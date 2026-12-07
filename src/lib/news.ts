"use cache";

/**
 * Public read layer. Every public page reads through here.
 *
 * Results are cached ("minutes" profile) and tagged "news". The admin calls
 * updateTag("news") on every save/delete, so readers see changes on their next
 * request while normal traffic is served from cache, not the database.
 */
import { and, desc, eq, ilike, ne, or, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { getDb, schema } from "@/db";
import type { ArticleRow } from "@/db/schema";
import type { Article, CategorySlug, Media } from "./types";

const published = eq(schema.articles.status, "published");

function toMedia(r: ArticleRow): Media {
  if (r.mediaType === "youtube") {
    return {
      type: "youtube",
      videoId: r.mediaUrl,
      poster: r.posterUrl ?? `https://i.ytimg.com/vi/${r.mediaUrl}/hqdefault.jpg`,
      alt: r.mediaAlt,
    };
  }
  if (r.mediaType === "video") {
    return { type: "video", src: r.mediaUrl, poster: r.posterUrl ?? "/logo.png", alt: r.mediaAlt };
  }
  return { type: "image", src: r.mediaUrl, alt: r.mediaAlt };
}

function toArticle(r: ArticleRow): Article {
  const pub = (r.publishedAt ?? r.createdAt).toISOString();
  return {
    id: r.id,
    slug: r.slug,
    category: r.category as CategorySlug,
    title: r.title,
    summary: r.summary,
    highlights: r.highlights,
    body: r.body
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean),
    media: toMedia(r),
    author: r.byline,
    location: r.location ?? undefined,
    publishedAt: pub,
    updatedAt: r.updatedAt > (r.publishedAt ?? r.createdAt) ? r.updatedAt.toISOString() : pub,
    isBreaking: r.isBreaking,
    isLive: r.isLive,
    tags: r.tags,
  };
}

const latestFirst = desc(schema.articles.publishedAt);

export async function getAllArticles(limit = 60): Promise<Article[]> {
  cacheLife("minutes");
  cacheTag("news");
  const rows = await getDb().select().from(schema.articles).where(published).orderBy(latestFirst).limit(limit);
  return rows.map(toArticle);
}

export async function getBreaking(): Promise<Article[]> {
  cacheLife("minutes");
  cacheTag("news");
  const rows = await getDb()
    .select()
    .from(schema.articles)
    .where(and(published, eq(schema.articles.isBreaking, true)))
    .orderBy(latestFirst)
    .limit(8);
  return rows.map(toArticle);
}

export async function getByCategory(category: CategorySlug, limit = 30): Promise<Article[]> {
  cacheLife("minutes");
  cacheTag("news");
  const rows = await getDb()
    .select()
    .from(schema.articles)
    .where(and(published, eq(schema.articles.category, category)))
    .orderBy(latestFirst)
    .limit(limit);
  return rows.map(toArticle);
}

export async function getArticle(slug: string): Promise<Article | null> {
  cacheLife("minutes");
  cacheTag("news");
  const [row] = await getDb()
    .select()
    .from(schema.articles)
    .where(and(published, eq(schema.articles.slug, slug)))
    .limit(1);
  return row ? toArticle(row) : null;
}

export async function getRelated(article: Article, limit = 4): Promise<Article[]> {
  cacheLife("minutes");
  cacheTag("news");
  const rows = await getDb()
    .select()
    .from(schema.articles)
    .where(and(published, ne(schema.articles.slug, article.slug)))
    .orderBy(sql`(${schema.articles.category} = ${article.category}) desc`, latestFirst)
    .limit(limit);
  return rows.map(toArticle);
}

export async function searchArticles(q: string): Promise<Article[]> {
  cacheLife("minutes");
  cacheTag("news");
  const needle = q.trim();
  if (!needle) return [];
  // Escape LIKE wildcards so user input is matched literally.
  const pattern = `%${needle.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const rows = await getDb()
    .select()
    .from(schema.articles)
    .where(
      and(
        published,
        or(
          ilike(schema.articles.title, pattern),
          ilike(schema.articles.summary, pattern),
          sql`${schema.articles.tags}::text ILIKE ${pattern}`,
        ),
      ),
    )
    .orderBy(latestFirst)
    .limit(30);
  return rows.map(toArticle);
}
