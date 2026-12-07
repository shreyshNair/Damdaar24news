import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ReadingProgress, ShareBar } from "@/components/client";
import { ArticleSkeleton } from "@/components/skeletons";
import { LiveTag, SectionHead, StoryCard } from "@/components/stories";
import { getCategory } from "@/lib/categories";
import { formatDateTime } from "@/lib/format";
import { getAllArticles, getArticle, getRelated } from "@/lib/news";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import type { Article } from "@/lib/types";

type Props = PageProps<"/[category]/[slug]">;

// Prerender every current story; newer ones render on first visit and are cached.
export async function generateStaticParams() {
  const all = await getAllArticles();
  // Cache Components needs at least one entry; the placeholder renders a 404.
  if (!all.length) return [{ category: "desh", slug: "__placeholder__" }];
  return all.map((a) => ({ category: a.category, slug: a.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const a = await getArticle(slug);
  if (!a) return {};
  const image = a.media.type === "image" ? a.media.src : a.media.poster;
  return {
    title: a.title,
    description: a.summary,
    alternates: { canonical: `/${a.category}/${a.slug}` },
    openGraph: {
      type: "article",
      title: a.title,
      description: a.summary,
      images: [{ url: image, alt: a.media.alt }],
      publishedTime: a.publishedAt,
      modifiedTime: a.updatedAt,
      authors: [a.author],
      section: getCategory(a.category)?.name,
    },
    twitter: { card: "summary_large_image", title: a.title, description: a.summary, images: [image] },
  };
}

export default function ArticlePage(props: Props) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <ArticleContent params={props.params} />
    </Suspense>
  );
}

async function ArticleContent({ params }: { params: Props["params"] }) {
  const { category, slug } = await params;
  const a = await getArticle(slug);
  if (!a || a.category !== category) notFound();
  const related = await getRelated(a);
  const cat = getCategory(a.category)!;
  const updated = a.updatedAt !== a.publishedAt;

  return (
    <>
      <ReadingProgress />
      <JsonLd a={a} />
      <article className="mx-auto max-w-[1240px] px-4 pt-8 md:px-6">
        <div className="mx-auto max-w-[760px]">
          <nav aria-label="ब्रेडक्रम्ब" className="flex items-center gap-2 text-[0.9rem] text-muted">
            <Link href="/" className="hover:text-ink">
              होम
            </Link>
            <span aria-hidden>/</span>
            <Link
              href={`/${cat.slug}`}
              className="bg-red px-2.5 py-0.5 font-medium text-white transition-colors hover:bg-red-deep"
            >
              {cat.name}
            </Link>
            {a.isLive && (
              <span className="ml-1">
                <LiveTag />
              </span>
            )}
          </nav>

          <h1 className="headline-xl mt-4 text-[2.2rem] sm:text-[3rem] lg:text-[3.5rem]">{a.title}</h1>
          <p className="mt-4 text-[1.2rem] leading-relaxed text-ink/75">{a.summary}</p>

          <div className="mt-6 flex flex-col gap-4 border-y border-rule py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-[0.92rem] leading-snug">
              <p className="font-semibold">
                {a.author}
                {a.location && <span className="font-normal text-muted">, {a.location}</span>}
              </p>
              <p className="text-muted">
                {updated ? (
                  <>
                    अपडेटेड: <time dateTime={a.updatedAt}>{formatDateTime(a.updatedAt)}</time>
                  </>
                ) : (
                  <>
                    प्रकाशित: <time dateTime={a.publishedAt}>{formatDateTime(a.publishedAt)}</time>
                  </>
                )}
              </p>
            </div>
            <ShareBar title={a.title} path={`/${a.category}/${a.slug}`} />
          </div>
        </div>

        <figure className="mx-auto mt-8 max-w-[1000px]">
          <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-mist">
            {a.media.type === "image" ? (
              <Image
                src={a.media.src}
                alt={a.media.alt}
                fill
                priority
                sizes="(min-width: 1040px) 1000px, 100vw"
                className="object-cover"
              />
            ) : a.media.type === "youtube" ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${a.media.videoId}?rel=0`}
                title={a.media.alt}
                loading="lazy"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="size-full"
              />
            ) : (
              <video
                controls
                playsInline
                preload="metadata"
                poster={a.media.poster}
                className="size-full bg-black object-contain"
              >
                <source src={a.media.src} type="video/mp4" />
              </video>
            )}
          </div>
          <figcaption className="mt-2 text-[0.85rem] text-muted">
            {a.media.alt}
            {a.media.type === "image" && a.media.credit && <span> · {a.media.credit}</span>}
          </figcaption>
        </figure>

        <div className="mx-auto mt-10 max-w-[760px]">
          {a.highlights.length > 1 && (
            <section aria-labelledby="hl" className="mb-10 rounded-md bg-mist p-6">
              <h2 id="hl" className="headline text-[1.25rem]">
                मुख्य बातें
              </h2>
              <ul className="mt-3 space-y-2">
                {a.highlights.map((h) => (
                  <li key={h} className="flex gap-3 text-[1.05rem]">
                    <span aria-hidden className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-red" />
                    {h}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="prose-hi">
            {a.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {a.tags.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="टैग">
              {a.tags.map((t) => (
                <li key={t}>
                  <Link
                    href={`/search?q=${encodeURIComponent(t)}`}
                    className="inline-block rounded-full border border-rule px-3 py-1 text-[0.9rem] transition-colors hover:border-ink"
                  >
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8 border-t border-rule pt-6">
            <ShareBar title={a.title} path={`/${a.category}/${a.slug}`} />
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mx-auto mt-20 max-w-[1240px] px-4 md:px-6">
          <SectionHead title="ये भी पढ़ें" />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <StoryCard key={r.id} a={r} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function JsonLd({ a }: { a: Article }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.title,
    description: a.summary,
    image: [a.media.type === "image" ? a.media.src : a.media.poster],
    datePublished: a.publishedAt,
    dateModified: a.updatedAt,
    inLanguage: "hi-IN",
    author: [{ "@type": "Person", name: a.author }],
    publisher: {
      "@type": "NewsMediaOrganization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
    },
    mainEntityOfPage: `${SITE_URL}/${a.category}/${a.slug}`,
  };
  return (
    <script
      type="application/ld+json"
      // Escape "<" so article text can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
