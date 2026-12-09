"use client";

import Lenis from "lenis";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { formatDay, timeAgo } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import type { Category } from "@/lib/types";

/** Inertia scrolling. Skipped entirely for reduced-motion users. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 0.9, anchors: true });
    let id = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, []);
  return null;
}

/** Server renders the absolute time; the client swaps in "5 मिनट पहले". */
export function TimeAgo({ iso, fallback }: { iso: string; fallback: string }) {
  const [label, setLabel] = useState(fallback);
  useEffect(() => {
    const tick = () => setLabel(timeAgo(iso));
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, [iso]);
  return (
    <time dateTime={iso} title={fallback} suppressHydrationWarning>
      {label}
    </time>
  );
}

const noopSubscribe = () => () => {};

export function Today() {
  // null on the server (no clock during prerender), today's date on the client.
  const d = useSyncExternalStore(
    noopSubscribe,
    () => formatDay(new Date()),
    () => null,
  );
  return <span className="tabular-nums">{d ?? " "}</span>;
}

/** Header gets a hairline + tighter logo once the page scrolls. */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      data-scrolled={scrolled}
      className="group/header sticky top-0 z-40 bg-paper/95 backdrop-blur-md transition-shadow duration-300 data-[scrolled=true]:shadow-[0_1px_0_var(--color-rule)]"
    >
      {children}
    </header>
  );
}

export function NavLinks({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const active = pathname.split("/")[1] ?? "";
  const items = [{ slug: "", name: "होम" }, ...categories];
  return (
    <ul className="no-scrollbar flex gap-1 overflow-x-auto px-4 md:px-0">
      {items.map((c) => {
        const isActive = active === c.slug;
        return (
          <li key={c.slug} className="shrink-0">
            <Link
              href={`/${c.slug}`}
              aria-current={isActive ? "page" : undefined}
              className="relative block px-3 py-3 text-[0.98rem] font-medium text-ink/80 transition-colors hover:text-ink aria-[current=page]:text-red"
            >
              {c.name}
              <span
                aria-hidden
                className={`absolute inset-x-3 bottom-1.5 h-[2px] origin-left rounded-full bg-red transition-transform duration-300 ease-out ${
                  isActive ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function ShareBar({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = SITE_URL + path;
  const enc = encodeURIComponent;
  const links = [
    { name: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}`, icon: <WaIcon /> },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, icon: <FbIcon /> },
    { name: "X", href: `https://x.com/intent/post?text=${enc(title)}&url=${enc(url)}`, icon: <XIcon /> },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the URL is still in the address bar */
    }
  }

  return (
    <div className="flex items-center gap-2">
      {links.map((l) => (
        <a
          key={l.name}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${l.name} पर शेयर करें`}
          className="grid size-10 place-items-center rounded-full border border-rule text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-ink active:translate-y-0"
        >
          {l.icon}
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        className="h-10 rounded-full border border-rule px-4 text-sm font-medium transition-colors hover:border-ink"
        aria-live="polite"
      >
        {copied ? "लिंक कॉपी हो गया" : "लिंक कॉपी करें"}
      </button>
    </div>
  );
}

export function ReadingProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? h.scrollTop / max : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div aria-hidden className="fixed inset-x-0 top-0 z-50 h-[3px]">
      <div className="h-full origin-left bg-red" style={{ transform: `scaleX(${p})` }} />
    </div>
  );
}

const WaIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden>
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z" />
  </svg>
);
const FbIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden>
    <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1a23 23 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4Z" />
  </svg>
);
const XIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
    <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L2 3h6.3l4.4 5.9L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" />
  </svg>
);

/* ---------------- Google Translate language picker ---------------- */

const LANGS = [
  { code: "hi", label: "हिन्दी" },
  { code: "en", label: "English" },
  { code: "bho", label: "भोजपुरी" },
  { code: "mai", label: "मैथिली" },
  { code: "ta", label: "தமிழ்" },
] as const;
type LangCode = (typeof LANGS)[number]["code"];

function readLang(): LangCode {
  // Source is "auto" now; "/hi/" is accepted for readers who chose a language before.
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/(?:auto|hi)\/([a-z]+)/);
  const code = m?.[1];
  return (LANGS.find((l) => l.code === code)?.code ?? "hi") as LangCode;
}

/**
 * Source language is "auto": reporters may write a story in Hindi or English,
 * so Google has to detect it per piece of text rather than assume Hindi.
 */
function writeLang(code: LangCode) {
  const host = window.location.hostname;
  // Google reads the cookie on both the host and its parent domain, so set/clear both.
  const domains = ["", `; domain=${host}`, `; domain=.${host.split(".").slice(-2).join(".")}`];
  for (const d of domains) {
    document.cookie =
      code === "hi"
        ? `googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT${d}`
        : `googtrans=/auto/${code}; path=/; max-age=31536000; SameSite=Lax${d}`;
  }
}

/** True when the page shows a story written in a Latin-script language (e.g. English). */
function hasForeignText() {
  // Stories appear in <main> and in the breaking-news ticker.
  const text = [...document.querySelectorAll("main, .ticker")]
    .map((el) => {
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelectorAll(".notranslate, [translate='no'], script, style").forEach((n) => n.remove());
      return clone.textContent ?? "";
    })
    .join(" ");
  // Four Latin words in a row: a headline or sentence, not a stray brand name.
  return /[A-Za-z]{2,}(?:[\s,'’:-]+[A-Za-z]{2,}){3,}/.test(text);
}

function startTranslate() {
  patchDomForTranslate();
  keepBrandInTitle();
  loadGoogleTranslate();
}

/**
 * Google Translate rewrites text nodes behind React's back, which makes React
 * crash on its next DOM update. Keep React's removeChild/insertBefore from
 * throwing when the node it expects has been swapped out.
 */
function patchDomForTranslate() {
  const w = window as unknown as { __d24Patched?: boolean };
  if (w.__d24Patched) return;
  w.__d24Patched = true;
  const origRemove = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return origRemove.call(this, child) as T;
  };
  const origInsert = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return node;
    return origInsert.call(this, node, ref) as T;
  };
}

/** Google translates <title> too; put the English brand back after the last separator. */
function keepBrandInTitle() {
  const BRAND = "Damdaar24news";
  const fix = () => {
    const t = document.title;
    if (!t || t.includes(BRAND)) return;
    const m = t.match(/^(.*\s[|–—-]\s)[^|–—-]+$/);
    document.title = m ? m[1] + BRAND : `${t} | ${BRAND}`;
  };
  const titleEl = document.querySelector("title");
  if (!titleEl) return;
  new MutationObserver(fix).observe(titleEl, { childList: true, characterData: true, subtree: true });
  fix();
}

function loadGoogleTranslate() {
  if (document.getElementById("gt-script")) return;
  const w = window as unknown as {
    googleTranslateElementInit?: () => void;
    google?: { translate: { TranslateElement: new (o: object, id: string) => unknown } };
  };
  w.googleTranslateElementInit = () => {
    new w.google!.translate.TranslateElement(
      { pageLanguage: "auto", includedLanguages: LANGS.map((l) => l.code).join(","), autoDisplay: false },
      "google_translate_element",
    );
  };
  const s = document.createElement("script");
  s.id = "gt-script";
  s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  s.async = true;
  document.body.appendChild(s);
}

export function LanguagePicker() {
  const [lang, setLang] = useState<LangCode>("hi");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const current = readLang();
    if (current !== "hi") {
      startTranslate();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading a cookie on mount
      setLang(current);
      return;
    }
    // Hindi readers only download Google's script when a story isn't in Hindi.
    // Session-only cookie, so it never overrides a language the reader picked.
    const toHindi = () => {
      if (document.getElementById("gt-script") || !hasForeignText()) return false;
      document.cookie = "googtrans=/auto/hi; path=/; SameSite=Lax";
      startTranslate();
      return true;
    };
    if (toHindi()) return;
    // Client-side navigation swaps <main> without remounting the header.
    let t: ReturnType<typeof setTimeout>;
    const obs = new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => toHindi() && obs.disconnect(), 300);
    });
    obs.observe(document.body, { childList: true, subtree: true });
    return () => {
      clearTimeout(t);
      obs.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !(e.target as Element).closest("[data-langpicker]")) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  function choose(code: LangCode) {
    setOpen(false);
    if (code === lang) return;
    writeLang(code);
    window.location.reload();
  }

  const current = LANGS.find((l) => l.code === lang)!;

  return (
    <div data-langpicker translate="no" className="notranslate relative">
      <div id="google_translate_element" hidden />
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${current.label}`}
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 items-center gap-1.5 rounded-full border border-rule px-3 text-[0.92rem] font-medium transition-colors hover:border-ink"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
        <span className="hidden sm:inline">{current.label}</span>
        <svg viewBox="0 0 24 24" className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Language"
          className="absolute right-0 top-12 z-50 min-w-40 overflow-hidden rounded-xl border border-rule bg-paper py-1 shadow-[0_8px_30px_rgb(0_0_0/0.12)]"
        >
          {LANGS.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === lang}>
              <button
                type="button"
                onClick={() => choose(l.code)}
                className="flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left text-[0.98rem] hover:bg-mist aria-selected:text-red"
              >
                {l.label}
                {l.code === lang && (
                  <svg viewBox="0 0 24 24" className="size-4 text-red" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Horizontal snap rail with prev/next buttons that enable/disable at the ends. */
export function Rail({ children, label }: { children: React.ReactNode; label: string }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    if (!el) return;
    const update = () =>
      setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [el]);

  const go = (dir: 1 | -1) => el?.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  const btn =
    "grid size-10 place-items-center rounded-full border border-white/25 text-white transition-all hover:border-white hover:bg-white hover:text-ink disabled:pointer-events-none disabled:opacity-30";

  return (
    <div>
      <div
        ref={setEl}
        role="region"
        aria-label={label}
        data-lenis-prevent-horizontal
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:gap-4 md:mx-0 md:px-0"
      >
        {children}
      </div>
      <div className="mt-5 hidden justify-end gap-2 md:flex">
        <button type="button" className={btn} onClick={() => go(-1)} disabled={edge.start} aria-label="पिछले वीडियो">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <button type="button" className={btn} onClick={() => go(1)} disabled={edge.end} aria-label="अगले वीडियो">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
