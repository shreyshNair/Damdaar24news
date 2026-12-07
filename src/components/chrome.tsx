import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CATEGORIES } from "@/lib/categories";
import { getAllArticles, getBreaking } from "@/lib/news";
import { HeaderShell, LanguagePicker, NavLinks, Today } from "./client";

export function Header() {
  return (
    <HeaderShell>
      <div className="mx-auto flex max-w-[1240px] items-center gap-4 px-4 py-2.5 md:px-6">
        <Link href="/" className="flex items-center gap-3" aria-label="Damdaar24news — होम">
          <Image
            src="/logo.png"
            alt=""
            width={56}
            height={56}
            priority
            className="size-12 transition-[width,height] duration-300 group-data-[scrolled=true]/header:size-10 md:size-14"
          />
          <span className="hidden flex-col leading-tight sm:flex">
            <span translate="no" className="notranslate font-display text-[1.4rem] font-extrabold tracking-tight text-ink">Damdaar<span className="text-red">24</span>news</span>
            <span className="text-[0.8rem] text-muted">हर खबर सच तक</span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <LiveBug />
          <LanguagePicker />
          <span className="hidden text-sm text-muted lg:block">
            <Today />
          </span>
          <form action="/search" role="search" className="relative">
            <label htmlFor="q" className="sr-only">
              खबरें खोजें
            </label>
            <input
              id="q"
              name="q"
              type="search"
              placeholder="खबरें खोजें"
              maxLength={80}
              className="h-10 w-36 rounded-full border border-rule bg-mist pl-10 pr-4 text-[0.95rem] outline-none transition-[width,border-color,background-color] duration-300 placeholder:text-muted focus:w-56 focus:border-ink focus:bg-paper sm:w-44 sm:focus:w-64"
            />
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </form>
        </div>
      </div>

      <nav aria-label="श्रेणियां" className="border-y border-rule">
        <div className="mx-auto max-w-[1240px] md:px-3">
          <Suspense fallback={<NavFallback />}>
            <NavLinks categories={CATEGORIES} />
          </Suspense>
        </div>
      </nav>
    </HeaderShell>
  );
}

/** Like a channel's on-screen "LIVE" bug: only shows when a live story is running. */
async function LiveBug() {
  const live = (await getAllArticles(20)).find((a) => a.isLive);
  if (!live) return null;
  return (
    <Link
      href={`/${live.category}/${live.slug}`}
      title={live.title}
      className="flex h-10 items-center gap-2 rounded-full bg-red pl-3 pr-3.5 text-[0.92rem] font-semibold text-white transition-colors hover:bg-red-deep"
    >
      <span className="live-dot size-2 rounded-full bg-white" aria-hidden />
      लाइव
      <span className="sr-only">: {live.title}</span>
    </Link>
  );
}

function NavFallback() {
  return (
    <ul className="no-scrollbar flex gap-1 overflow-x-auto px-4 md:px-0">
      {[{ slug: "", name: "होम" }, ...CATEGORIES].map((c) => (
        <li key={c.slug} className="shrink-0">
          <Link href={`/${c.slug}`} className="block px-3 py-3 text-[0.98rem] font-medium text-ink/80">
            {c.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export async function BreakingTicker() {
  const items = await getBreaking();
  if (!items.length) return null;
  // Duplicated once so the -50% translate loops seamlessly.
  const loop = [...items, ...items];
  return (
    <div className="ticker relative z-0 flex items-stretch overflow-hidden bg-red text-white">
      <div className="relative z-10 flex shrink-0 items-center gap-2 bg-red-deep px-4 text-[0.95rem] font-bold md:px-6">
        <span className="live-dot size-2 rounded-full bg-white" aria-hidden />
        ब्रेकिंग
      </div>
      <div className="min-w-0 flex-1 overflow-hidden" role="region" aria-label="ब्रेकिंग न्यूज़">
        <ul className="ticker-track flex w-max items-center">
          {loop.map((a, i) => (
            <li key={i} aria-hidden={i >= items.length || undefined} className="flex items-center">
              <Link
                href={`/${a.category}/${a.slug}`}
                tabIndex={i >= items.length ? -1 : undefined}
                className="block whitespace-nowrap px-6 py-2.5 text-[0.98rem] underline-offset-4 hover:underline"
              >
                {a.title}
              </Link>
              <span aria-hidden className="size-1 rounded-full bg-white/60" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-white/80">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-14 md:grid-cols-[1.2fr_2fr] md:px-6">
        <div>
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="" width={56} height={56} className="size-14" />
            <div>
              <p translate="no" className="notranslate font-display text-2xl font-extrabold tracking-tight text-white">Damdaar24news</p>
              <p className="text-sm text-white/60">हर खबर सच तक</p>
            </div>
          </div>
          <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-white/60">
            शहर, प्रदेश और देश की ताज़ा खबरें, बिना शोर के। खबर भेजने के लिए हमें इंस्टाग्राम पर मैसेज करें।
          </p>
          <a
            href="https://www.instagram.com/damdaar24news"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full border border-white/25 px-4 text-sm text-white transition-colors hover:border-white"
          >
            इंस्टाग्राम पर फ़ॉलो करें
          </a>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          <div>
            <p className="mb-3 text-sm text-white/50">श्रेणियां</p>
            <ul className="space-y-1.5">
              {CATEGORIES.slice(0, 5).map((c) => (
                <li key={c.slug}>
                  <Link href={`/${c.slug}`} className="hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-3 text-sm text-white/50">&nbsp;</p>
            <ul className="space-y-1.5">
              {CATEGORIES.slice(5).map((c) => (
                <li key={c.slug}>
                  <Link href={`/${c.slug}`} className="hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-3 text-sm text-white/50">हमारे बारे में</p>
            <ul className="space-y-1.5">
              <li>संपर्क करें</li>
              <li>विज्ञापन दें</li>
              <li>गोपनीयता नीति</li>
              <li>सुधार नीति</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-white/50 md:px-6">
          <p>
            © 2026 <span translate="no" className="notranslate">Damdaar24news</span>। सर्वाधिकार सुरक्षित।
          </p>
          <Link
            href="/admin/login"
            rel="nofollow"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            एडमिन लॉग इन
          </Link>
        </div>
      </div>
    </footer>
  );
}
