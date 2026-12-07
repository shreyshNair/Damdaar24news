import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { ArticleEditor } from "../../ui";

export default function EditArticlePage(props: PageProps<"/admin/edit/[id]">) {
  return (
    <Suspense fallback={<p className="text-muted">लोड हो रहा है…</p>}>
      <EditArticle params={props.params} />
    </Suspense>
  );
}

async function EditArticle({ params }: { params: PageProps<"/admin/edit/[id]">["params"] }) {
  const user = await requireUser();
  const id = z.string().uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const [a] = await getDb().select().from(schema.articles).where(eq(schema.articles.id, id.data)).limit(1);
  if (!a || (user.role !== "admin" && a.authorId !== user.id)) notFound();
  return (
    <>
      <h1 className="headline mb-6 text-[2rem] leading-none">खबर बदलें</h1>
      <ArticleEditor
        defaultByline={user.name}
        article={{
          id: a.id,
          title: a.title,
          summary: a.summary,
          category: a.category,
          body: a.body,
          highlights: a.highlights,
          tags: a.tags,
          mediaType: a.mediaType,
          mediaUrl: a.mediaUrl,
          posterUrl: a.posterUrl,
          mediaAlt: a.mediaAlt,
          location: a.location,
          byline: a.byline,
          isBreaking: a.isBreaking,
          isLive: a.isLive,
          status: a.status,
        }}
      />
    </>
  );
}
