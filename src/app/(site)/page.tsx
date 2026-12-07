import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { getAllArticles } from "@/lib/news";
import type { Article, CategorySlug } from "@/lib/types";
import {
  LatestWire,
  LeadStory,
  SectionHead,
  StoryCard,
  StoryRow,
  VideoCard,
} from "@/components/stories";

const BLOCKS: CategorySlug[] = ["shahar", "pradesh", "desh", "rajneeti", "apradh", "khel"];

export default async function Home() {
  const all = await getAllArticles();
  const text = all.filter((a) => a.category !== "video");
  const videos = all.filter((a) => a.category === "video");

  if (!all.length) {
    return (
      <div className="mx-auto max-w-[640px] px-4 py-28 text-center">
        <h1 className="headline text-[1.8rem]">आज की खबरें जल्द आ रही हैं</h1>
        <p className="mt-3 text-muted">हमारी टीम ताज़ा खबरें जोड़ रही है। थोड़ी देर में फिर देखें।</p>
      </div>
    );
  }

  const lead = text[0] ?? all[0];
  const top = text.filter((a) => a.id !== lead.id).slice(0, 3);
  const wire = all.slice(0, 9);
  const used = new Set([lead, ...top].map((a) => a.id));

  return (
    <div className="mx-auto max-w-[1240px] px-4 md:px-6">
      <h1 className="sr-only">Damdaar24news — आज की ताज़ा खबरें</h1>

      {/* Lead + latest wire */}
      <section className="grid gap-10 pt-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <div>
          <LeadStory a={lead} />
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {top.map((a) => (
              <StoryCard key={a.id} a={a} />
            ))}
          </div>
        </div>
        <aside aria-labelledby="latest" className="lg:sticky lg:top-36 lg:self-start">
          <div className="mb-5 flex items-center justify-between border-b-2 border-ink pb-2">
            <h2 id="latest" className="headline text-[1.5rem] leading-none">
              ताज़ा खबरें
            </h2>
            <span className="flex items-center gap-1.5 text-[0.85rem] text-muted">
              <span className="live-dot size-1.5 rounded-full bg-red" aria-hidden />
              लगातार अपडेट
            </span>
          </div>
          <LatestWire items={wire} />
        </aside>
      </section>

      {/* Video band — the one dark surface on the page */}
      {videos.length > 0 && (
        <section className="relative left-1/2 mt-20 w-screen -translate-x-1/2 bg-ink py-12 text-white">
          <div className="mx-auto max-w-[1240px] px-4 md:px-6">
            <div className="mb-6 flex items-end justify-between border-b-2 border-white pb-2">
              <h2 className="headline text-[1.75rem] leading-none">वीडियो</h2>
              <Link href="/video" className="text-[0.92rem] font-medium text-white/80 hover:text-white">
                सभी वीडियो
              </Link>
            </div>
            <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
              {videos.map((v) => (
                <VideoCard key={v.id} a={v} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Category blocks */}
      <div className="mt-20 grid gap-x-12 gap-y-16 lg:grid-cols-2">
        {BLOCKS.map((slug) => {
          const cat = CATEGORIES.find((c) => c.slug === slug)!;
          const items = text.filter((a) => a.category === slug);
          if (!items.length) return null;
          return <CategoryBlock key={slug} title={cat.name} href={`/${slug}`} items={items} used={used} />;
        })}
      </div>
    </div>
  );
}

function CategoryBlock({
  title,
  href,
  items,
  used,
}: {
  title: string;
  href: string;
  items: Article[];
  used: Set<string>;
}) {
  // Prefer stories not already shown above the fold.
  const ordered = [...items.filter((a) => !used.has(a.id)), ...items.filter((a) => used.has(a.id))];
  const [first, ...rest] = ordered;
  return (
    <section>
      <SectionHead title={title} href={href} />
      <StoryCard a={first} />
      {rest.length > 0 && (
        <div className="mt-6 space-y-5 border-t border-rule pt-5">
          {rest.slice(0, 3).map((a) => (
            <StoryRow key={a.id} a={a} showCategory={false} />
          ))}
        </div>
      )}
    </section>
  );
}
