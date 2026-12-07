import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { getAllArticles } from "@/lib/news";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getAllArticles();
  return [
    { url: SITE_URL, changeFrequency: "always", priority: 1 },
    ...CATEGORIES.map((c) => ({ url: `${SITE_URL}/${c.slug}`, changeFrequency: "hourly" as const, priority: 0.8 })),
    ...articles.map((a) => ({ url: `${SITE_URL}/${a.category}/${a.slug}`, lastModified: a.updatedAt, priority: 0.6 })),
  ];
}
