import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { Suspense } from "react";
import { getDb, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { getCategory } from "@/lib/categories";
import { formatDateTime } from "@/lib/format";
import { RETENTION_DAYS } from "@/lib/retention";
import { deleteArticle } from "./actions";
import { DeleteButton, ResetForm } from "./ui";

export default function Dashboard(props: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="text-muted">लोड हो रहा है…</p>}>
      <DashboardContent searchParams={props.searchParams} />
    </Suspense>
  );
}

async function DashboardContent({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const user = await requireUser();
  const { saved } = await searchParams;
  const db = getDb();
  const rows = await db
    .select({
      id: schema.articles.id,
      slug: schema.articles.slug,
      title: schema.articles.title,
      category: schema.articles.category,
      status: schema.articles.status,
      isBreaking: schema.articles.isBreaking,
      authorId: schema.articles.authorId,
      byline: schema.articles.byline,
      publishedAt: schema.articles.publishedAt,
      updatedAt: schema.articles.updatedAt,
    })
    .from(schema.articles)
    .where(user.role === "admin" ? undefined : eq(schema.articles.authorId, user.id))
    .orderBy(desc(schema.articles.updatedAt))
    .limit(200);

  const published = rows.filter((r) => r.status === "published").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="headline text-[2rem] leading-none">खबरें</h1>
          <p className="mt-2 text-muted">
            {published} प्रकाशित · {rows.length - published} ड्राफ़्ट · {RETENTION_DAYS} दिन से पुरानी खबरें अपने आप हट जाती हैं
          </p>
        </div>
        <Link href="/admin/new"
          className="inline-flex h-11 items-center rounded-full bg-red px-6 font-medium text-white transition-colors hover:bg-red-deep">
          नई खबर लिखें
        </Link>
      </div>

      {saved && (
        <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-green-800">
          {saved === "published" ? "खबर प्रकाशित हो गई। साइट पर दिखने में एक मिनट तक लग सकता है।" : "ड्राफ़्ट सेव हो गया।"}
        </p>
      )}

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-rule bg-paper px-6 py-16 text-center">
          <p className="text-lg">अभी कोई खबर नहीं है।</p>
          <Link href="/admin/new" className="mt-2 inline-block font-medium text-red hover:underline">पहली खबर लिखें</Link>
        </div>
      ) : (
        <ul className="divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-paper">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
              <div className="min-w-0 flex-1 basis-80">
                <Link href={`/admin/edit/${r.id}`} className="headline text-[1.1rem] hover:text-red">
                  {r.title}
                </Link>
                <p className="mt-0.5 text-[0.85rem] text-muted">
                  {getCategory(r.category)?.name} · {r.byline} ·{" "}
                  {r.publishedAt ? formatDateTime(r.publishedAt.toISOString()) : `बदला: ${formatDateTime(r.updatedAt.toISOString())}`}
                </p>
              </div>
              <div className="flex items-center gap-4">
                {r.isBreaking && <span className="rounded-full bg-red/10 px-2.5 py-0.5 text-[0.8rem] text-red-deep">ब्रेकिंग</span>}
                <span className={`rounded-full px-2.5 py-0.5 text-[0.8rem] ${r.status === "published" ? "bg-green-50 text-green-800" : "bg-mist text-muted"}`}>
                  {r.status === "published" ? "प्रकाशित" : "ड्राफ़्ट"}
                </span>
                {r.status === "published" && (
                  <Link href={`/${r.category}/${r.slug}`} target="_blank" className="text-[0.9rem] hover:underline">देखें</Link>
                )}
                <Link href={`/admin/edit/${r.id}`} className="text-[0.9rem] hover:underline">बदलें</Link>
                <form action={deleteArticle}>
                  <input type="hidden" name="id" value={r.id} />
                  <DeleteButton />
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      {user.role === "admin" && (
        <section className="rounded-xl border border-rule bg-paper p-6">
          <h2 className="headline text-[1.25rem]">नए दिन की शुरुआत</h2>
          <div className="mt-3">
            <ResetForm />
          </div>
        </section>
      )}
    </div>
  );
}
