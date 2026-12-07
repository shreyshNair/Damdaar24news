/**
 * Loads the sample stories so the demo isn't empty.
 *   npm run seed
 * Safe to re-run: existing slugs are skipped. They'll roll off automatically
 * after RETENTION_DAYS like any other story.
 */
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../src/db/schema";
import { SEED } from "../src/lib/seed";

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL missing. Run: vercel env pull .env.local --yes");
  const db = drizzle(neon(process.env.DATABASE_URL), { schema });
  const now = Date.now();

  const rows = SEED.map((s) => {
    const published = new Date(now - s.minutesAgo * 60_000);
    return {
      slug: s.slug,
      category: s.category,
      title: s.title,
      summary: s.summary,
      highlights: s.highlights,
      body: s.body.join("\n\n"),
      // Sample "videos" have no real file, so they're stored as photo posts using their poster.
      mediaType: "image" as const,
      mediaUrl: s.media.type === "image" ? s.media.src : s.media.poster,
      posterUrl: null,
      mediaAlt: s.media.alt,
      location: s.location ?? null,
      byline: s.author,
      tags: s.tags,
      isBreaking: !!s.isBreaking,
      isLive: !!s.isLive,
      status: "published" as const,
      publishedAt: published,
      createdAt: published,
      updatedAt: new Date(now - (s.updatedMinutesAgo ?? s.minutesAgo) * 60_000),
    };
  });

  const inserted = await db.insert(schema.articles).values(rows).onConflictDoNothing().returning({ id: schema.articles.id });
  console.log(`Inserted ${inserted.length} sample stories.`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
