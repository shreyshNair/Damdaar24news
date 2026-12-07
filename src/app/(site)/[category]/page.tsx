import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CATEGORIES, getCategory, isCategory } from "@/lib/categories";
import { getByCategory } from "@/lib/news";
import { LeadStory, StoryCard, StoryRow } from "@/components/stories";
import { GridSkeleton } from "@/components/skeletons";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata(props: PageProps<"/[category]">): Promise<Metadata> {
  const { category } = await props.params;
  const cat = getCategory(category);
  if (!cat) return {};
  return {
    title: `${cat.name} समाचार`,
    description: `${cat.name} की ताज़ा खबरें — Damdaar24news`,
    alternates: { canonical: `/${cat.slug}` },
  };
}

export default function CategoryPage(props: PageProps<"/[category]">) {
  return (
    <div className="mx-auto max-w-[1240px] px-4 md:px-6">
      <Suspense fallback={<GridSkeleton />}>
        <CategoryContent params={props.params} />
      </Suspense>
    </div>
  );
}

async function CategoryContent({ params }: { params: PageProps<"/[category]">["params"] }) {
  const { category } = await params;
  if (!isCategory(category)) notFound();
  const cat = getCategory(category)!;
  const items = await getByCategory(category);

  const [lead, ...rest] = items;
  const cards = rest.slice(0, 6);
  const rows = rest.slice(6);

  return (
    <>
      <header className="flex items-center gap-4 pt-10">
        <h1 className="headline-xl flex items-center gap-4 text-[3rem] leading-none sm:text-[4.5rem]">
          <span aria-hidden className="h-[0.7em] w-2.5 bg-red" />
          {cat.name}
        </h1>
        <span aria-hidden className="h-px flex-1 bg-rule" />
        <p className="text-muted">{items.length} खबरें</p>
      </header>

      {!lead ? (
        <p className="py-20 text-center text-lg text-muted">
          इस श्रेणी में अभी कोई खबर नहीं है। होमपेज पर ताज़ा खबरें देखें।
        </p>
      ) : (
        <>
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
            <LeadStory a={lead} />
            {cards.length > 0 && (
              <div className="space-y-6 lg:border-l lg:border-rule lg:pl-8">
                {cards.slice(0, 4).map((a) => (
                  <StoryRow key={a.id} a={a} showCategory={false} />
                ))}
              </div>
            )}
          </div>
          {(cards.length > 4 || rows.length > 0) && (
            <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[...cards.slice(4), ...rows].map((a) => (
                <StoryCard key={a.id} a={a} />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
