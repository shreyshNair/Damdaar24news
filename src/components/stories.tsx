import Image from "next/image";
import Link from "next/link";
import { getCategory } from "@/lib/categories";
import { formatDateTime, formatTime } from "@/lib/format";
import type { Article } from "@/lib/types";
import { TimeAgo } from "./client";

const href = (a: Article) => `/${a.category}/${a.slug}`;
const poster = (a: Article) => (a.media.type === "image" ? a.media.src : a.media.poster);

function Thumb({
  a,
  sizes,
  className = "",
  priority,
}: {
  a: Article;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden rounded-md bg-mist ${className}`}>
      <Image
        src={poster(a)}
        alt={a.media.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-700 ease-[var(--ease-out-quart)] group-hover:scale-[1.03]"
      />
      {a.media.type !== "image" && <PlayBadge duration={a.media.duration} />}
    </div>
  );
}

export function PlayBadge({ duration }: { duration?: string }) {
  return (
    <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-black/70 py-1 pl-1.5 pr-2.5 text-xs font-medium text-white backdrop-blur">
      <span className="grid size-5 place-items-center rounded-full bg-red">
        <svg viewBox="0 0 24 24" className="ml-px size-2.5" fill="currentColor" aria-hidden>
          <path d="M7 4v16l13-8z" />
        </svg>
      </span>
      {duration && <span className="tabular-nums">{duration}</span>}
      <span className="sr-only">वीडियो</span>
    </span>
  );
}

export function Meta({ a, showCategory = true }: { a: Article; showCategory?: boolean }) {
  const cat = getCategory(a.category);
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.85rem] text-muted">
      {a.isLive && <LiveTag />}
      {showCategory && cat && <span className="font-medium text-red">{cat.name}</span>}
      <TimeAgo iso={a.publishedAt} fallback={formatDateTime(a.publishedAt)} />
    </p>
  );
}

export function LiveTag() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-red px-2 py-0.5 text-xs font-bold text-white">
      <span className="live-dot size-1.5 rounded-full bg-white" aria-hidden />
      लाइव
    </span>
  );
}

/** Homepage lead: the one place the headline gets to be loud. */
export function LeadStory({ a }: { a: Article }) {
  return (
    <article className="group">
      <Link href={href(a)} className="block">
        <Thumb a={a} sizes="(min-width: 1024px) 760px, 100vw" className="aspect-[16/10]" priority />
        <div className="mt-5">
          <Meta a={a} />
          <h2 className="headline-xl mt-2 text-[2.1rem] sm:text-[2.75rem] lg:text-[3.35rem]">
            <span className="hl-link">{a.title}</span>
          </h2>
          <p className="mt-3 max-w-[62ch] text-[1.08rem] text-ink/75">{a.summary}</p>
        </div>
      </Link>
    </article>
  );
}

export function StoryCard({ a, priority }: { a: Article; priority?: boolean }) {
  return (
    <article className="group">
      <Link href={href(a)} className="block">
        <Thumb a={a} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="aspect-[16/10]" priority={priority} />
        <div className="mt-3">
          <Meta a={a} />
          <h3 className="headline mt-1 text-[1.3rem]">
            <span className="hl-link">{a.title}</span>
          </h3>
        </div>
      </Link>
    </article>
  );
}

export function StoryRow({ a, showCategory = true }: { a: Article; showCategory?: boolean }) {
  return (
    <article className="group">
      <Link href={href(a)} className="flex gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="headline text-[1.12rem]">
            <span className="hl-link">{a.title}</span>
          </h3>
          <div className="mt-1.5">
            <Meta a={a} showCategory={showCategory} />
          </div>
        </div>
        <Thumb a={a} sizes="128px" className="aspect-[4/3] w-28 shrink-0 sm:w-32" />
      </Link>
    </article>
  );
}

/** Chronological wire: real sequence, so a time rail is honest here. */
export function LatestWire({ items }: { items: Article[] }) {
  return (
    <ol className="relative border-l border-rule">
      {items.map((a) => (
        <li key={a.id} className="group relative pb-5 pl-5 last:pb-0">
          <span
            aria-hidden
            className="absolute -left-[4.5px] top-[0.6rem] size-2 rounded-full border-2 border-paper bg-rule transition-colors group-hover:bg-red"
          />
          <Link href={href(a)} className="block">
            <span className="text-[0.82rem] font-medium tabular-nums text-muted">
              <TimeAgo iso={a.publishedAt} fallback={formatTime(a.publishedAt)} />
            </span>
            <span className="headline mt-0.5 block text-[1.06rem]">
              {a.isLive && (
                <span className="mr-2 inline-block align-[0.12em]">
                  <LiveTag />
                </span>
              )}
              <span className="hl-link">{a.title}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function SectionHead({ title, href: link }: { title: string; href?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b-2 border-ink pb-2">
      <h2 className="headline text-[1.75rem] leading-none">{title}</h2>
      {link && (
        <Link
          href={link}
          className="group/more flex items-center gap-1 text-[0.92rem] font-medium text-red"
        >
          सभी देखें
          <svg
            viewBox="0 0 24 24"
            className="size-4 transition-transform duration-300 group-hover/more:translate-x-1"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </Link>
      )}
    </div>
  );
}

export function VideoCard({ a }: { a: Article }) {
  return (
    <article className="group w-[78vw] shrink-0 snap-start sm:w-[340px]">
      <Link href={href(a)} className="block">
        <Thumb a={a} sizes="340px" className="aspect-video" />
        <h3 className="headline mt-3 text-[1.15rem] text-white">
          <span className="hl-link">{a.title}</span>
        </h3>
        <p className="mt-1 text-[0.85rem] text-white/60">
          <TimeAgo iso={a.publishedAt} fallback={formatDateTime(a.publishedAt)} />
        </p>
      </Link>
    </article>
  );
}
