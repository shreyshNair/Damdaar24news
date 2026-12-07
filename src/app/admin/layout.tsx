import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getUser } from "@/lib/auth";
import { logout } from "./actions";

export const metadata: Metadata = {
  title: "एडमिन",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-mist/60">
      <header className="sticky top-0 z-30 border-b border-rule bg-paper">
        <div className="mx-auto flex max-w-[1200px] items-center gap-6 px-4 py-2.5 md:px-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="" width={36} height={36} className="size-9" />
            <span className="headline text-[1.15rem]">न्यूज़रूम</span>
          </Link>
          <Suspense>
            <AdminNav />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">{children}</main>
    </div>
  );
}

async function AdminNav() {
  const user = await getUser();
  if (!user) return null;
  return (
    <>
      <nav className="flex gap-1 text-[0.95rem]">
        <Link href="/admin" className="rounded-full px-3 py-1.5 hover:bg-mist">खबरें</Link>
        <Link href="/admin/new" className="rounded-full px-3 py-1.5 hover:bg-mist">नई खबर</Link>
        {user.role === "admin" && (
          <Link href="/admin/team" className="rounded-full px-3 py-1.5 hover:bg-mist">टीम</Link>
        )}
        <Link href="/" target="_blank" className="rounded-full px-3 py-1.5 text-muted hover:bg-mist">साइट देखें</Link>
      </nav>
      <form action={logout} className="ml-auto flex items-center gap-3 text-[0.9rem]">
        <span className="hidden text-muted sm:inline">{user.name}</span>
        <button className="rounded-full border border-rule px-3 py-1.5 hover:border-ink">लॉग आउट</button>
      </form>
    </>
  );
}
