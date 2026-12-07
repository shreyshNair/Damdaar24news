import type { Metadata } from "next";
import { Suspense } from "react";
import { StoryRow } from "@/components/stories";
import { searchArticles } from "@/lib/news";

export const metadata: Metadata = {
  title: "खोज",
  robots: { index: false, follow: true },
};

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <div className="mx-auto max-w-[820px] px-4 pt-10 md:px-6">
      <Suspense fallback={<p className="text-muted">खोज रहे हैं…</p>}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const raw = (await searchParams).q;
  // Normalise untrusted input: single string, trimmed, length-capped.
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 80);
  const results = q ? await searchArticles(q) : [];

  return (
    <>
      <h1 className="headline-xl border-b-2 border-ink pb-3 text-[2.4rem] leading-none">
        {q ? <>“{q}” के नतीजे</> : "खबरें खोजें"}
      </h1>
      <form action="/search" role="search" className="mt-6 flex gap-2">
        <label htmlFor="sq" className="sr-only">
          खोज शब्द
        </label>
        <input
          id="sq"
          name="q"
          type="search"
          defaultValue={q}
          maxLength={80}
          placeholder="जैसे: चुनाव, बारिश, क्रिकेट"
          className="h-12 flex-1 rounded-full border border-rule bg-mist px-5 outline-none transition-colors focus:border-ink focus:bg-paper"
        />
        <button className="h-12 rounded-full bg-red px-6 font-medium text-white transition-colors hover:bg-red-deep">
          खोजें
        </button>
      </form>

      {q && (
        <p className="mt-6 text-muted">
          {results.length ? `${results.length} ${results.length === 1 ? "खबर मिली" : "खबरें मिलीं"}` : "कोई खबर नहीं मिली। कोई दूसरा शब्द आज़माएं।"}
        </p>
      )}
      <div className="mt-6 space-y-6">
        {results.map((a) => (
          <StoryRow key={a.id} a={a} />
        ))}
      </div>
    </>
  );
}
