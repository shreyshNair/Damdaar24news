import { asc } from "drizzle-orm";
import { Suspense } from "react";
import { getDb, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { toggleUser } from "../actions";
import { NewUserForm } from "../ui";

export default function TeamPage() {
  return (
    <Suspense fallback={<p className="text-muted">लोड हो रहा है…</p>}>
      <Team />
    </Suspense>
  );
}

async function Team() {
  const me = await requireUser("admin");
  const users = await getDb()
    .select({
      id: schema.users.id,
      name: schema.users.name,
      email: schema.users.email,
      role: schema.users.role,
      active: schema.users.active,
    })
    .from(schema.users)
    .orderBy(asc(schema.users.createdAt));

  return (
    <div className="space-y-8">
      <h1 className="headline text-[2rem] leading-none">टीम</h1>
      <ul className="divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-paper">
        {users.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{u.name}</p>
              <p className="text-[0.88rem] text-muted">{u.email}</p>
            </div>
            <span className="text-[0.88rem] text-muted">{u.role === "admin" ? "एडमिन" : "रिपोर्टर"}</span>
            {u.id !== me.id ? (
              <form action={toggleUser}>
                <input type="hidden" name="id" value={u.id} />
                <button className="rounded-full border border-rule px-3 py-1 text-[0.88rem] hover:border-ink">
                  {u.active ? "खाता बंद करें" : "खाता चालू करें"}
                </button>
              </form>
            ) : (
              <span className="text-[0.88rem] text-muted">आप</span>
            )}
          </li>
        ))}
      </ul>
      <section className="rounded-xl border border-rule bg-paper p-6">
        <h2 className="headline mb-4 text-[1.25rem]">नया खाता बनाएं</h2>
        <NewUserForm />
      </section>
    </div>
  );
}
