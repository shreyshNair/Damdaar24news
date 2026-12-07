import type { Category, CategorySlug } from "./types";

export const CATEGORIES: Category[] = [
  { slug: "desh", name: "देश", en: "India" },
  { slug: "pradesh", name: "प्रदेश", en: "State" },
  { slug: "shahar", name: "शहर", en: "City" },
  { slug: "rajneeti", name: "राजनीति", en: "Politics" },
  { slug: "apradh", name: "अपराध", en: "Crime" },
  { slug: "khel", name: "खेल", en: "Sports" },
  { slug: "manoranjan", name: "मनोरंजन", en: "Entertainment" },
  { slug: "business", name: "बिज़नेस", en: "Business" },
  { slug: "dharm", name: "धर्म", en: "Religion" },
  { slug: "video", name: "वीडियो", en: "Videos" },
];

const bySlug = new Map(CATEGORIES.map((c) => [c.slug, c]));

export function getCategory(slug: string): Category | undefined {
  return bySlug.get(slug as CategorySlug);
}

export function isCategory(slug: string): slug is CategorySlug {
  return bySlug.has(slug as CategorySlug);
}
