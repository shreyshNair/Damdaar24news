import { BreakingTicker, Footer, Header } from "@/components/chrome";
import { SmoothScroll } from "@/components/client";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        मुख्य सामग्री पर जाएं
      </a>
      <SmoothScroll />
      <Header />
      <BreakingTicker />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
