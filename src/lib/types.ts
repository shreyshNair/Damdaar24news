export type CategorySlug =
  | "desh"
  | "pradesh"
  | "shahar"
  | "rajneeti"
  | "apradh"
  | "khel"
  | "manoranjan"
  | "business"
  | "dharm"
  | "video";

export type Category = {
  slug: CategorySlug;
  name: string; // Hindi display name
  en: string; // English, for metadata/URLs
};

export type Media =
  | { type: "image"; src: string; alt: string; credit?: string }
  | { type: "video"; src: string; poster: string; alt: string; duration?: string }
  | { type: "youtube"; videoId: string; poster: string; alt: string; duration?: string };

export type Article = {
  id: string;
  slug: string;
  category: CategorySlug;
  title: string;
  summary: string;
  highlights: string[];
  body: string[]; // paragraphs
  media: Media;
  author: string;
  location?: string;
  publishedAt: string; // ISO
  updatedAt: string; // ISO
  isBreaking?: boolean;
  isLive?: boolean;
  tags: string[];
};
