import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { ArticleEditor } from "../ui";

export default function NewArticlePage() {
  return (
    <Suspense fallback={<p className="text-muted">लोड हो रहा है…</p>}>
      <NewArticle />
    </Suspense>
  );
}

async function NewArticle() {
  const user = await requireUser();
  return (
    <>
      <h1 className="headline mb-6 text-[2rem] leading-none">नई खबर</h1>
      <ArticleEditor defaultByline={user.name} />
    </>
  );
}
