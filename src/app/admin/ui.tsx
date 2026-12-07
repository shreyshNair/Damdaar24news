"use client";

import { upload } from "@vercel/blob/client";
import Image from "next/image";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { CATEGORIES } from "@/lib/categories";
import { createUser, login, resetAll, saveArticle, type FormState } from "./actions";

export const field =
  "w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-[1rem] outline-none transition-colors focus:border-ink";
const label = "mb-1.5 block text-[0.92rem] font-medium";

function Alert({ state }: { state: FormState }) {
  if (!state?.error && !state?.ok) return null;
  return (
    <p
      role={state.error ? "alert" : "status"}
      className={`rounded-lg px-4 py-3 text-[0.95rem] ${state.error ? "bg-red/10 text-red-deep" : "bg-green-50 text-green-800"}`}
    >
      {state.error ?? state.ok}
    </p>
  );
}

function Submit({ children, name, value, variant = "primary" }: {
  children: React.ReactNode;
  name?: string;
  value?: string;
  variant?: "primary" | "ghost";
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      className={
        variant === "primary"
          ? "h-11 rounded-full bg-red px-6 font-medium text-white transition-colors hover:bg-red-deep disabled:opacity-60"
          : "h-11 rounded-full border border-rule px-6 font-medium transition-colors hover:border-ink disabled:opacity-60"
      }
    >
      {pending ? "रुकिए…" : children}
    </button>
  );
}

/* ---------------- login ---------------- */

export function LoginForm() {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <Alert state={state} />
      <div>
        <label htmlFor="email" className={label}>ईमेल</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={field} />
      </div>
      <div>
        <label htmlFor="password" className={label}>पासवर्ड</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={field} />
      </div>
      <Submit>लॉग इन करें</Submit>
    </form>
  );
}

/* ---------------- article editor ---------------- */

export type EditorArticle = {
  id: string;
  title: string;
  summary: string;
  category: string;
  body: string;
  highlights: string[];
  tags: string[];
  mediaType: "image" | "video" | "youtube";
  mediaUrl: string;
  posterUrl: string | null;
  mediaAlt: string;
  location: string | null;
  byline: string;
  isBreaking: boolean;
  isLive: boolean;
  status: "draft" | "published";
};

export function ArticleEditor({ article, defaultByline }: { article?: EditorArticle; defaultByline: string }) {
  const [state, action] = useActionState(saveArticle, undefined);
  const [mediaType, setMediaType] = useState<EditorArticle["mediaType"]>(article?.mediaType ?? "image");
  const [mediaUrl, setMediaUrl] = useState(article?.mediaUrl ?? "");
  const [posterUrl, setPosterUrl] = useState(article?.posterUrl ?? "");
  const [ytInput, setYtInput] = useState(article?.mediaType === "youtube" ? `https://youtu.be/${article.mediaUrl}` : "");

  function switchType(t: EditorArticle["mediaType"]) {
    setMediaType(t);
    setMediaUrl("");
    setPosterUrl("");
    setYtInput("");
  }

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      {article && <input type="hidden" name="id" value={article.id} />}
      <input type="hidden" name="mediaType" value={mediaType} />
      <input type="hidden" name="mediaUrl" value={mediaUrl} />
      <input type="hidden" name="posterUrl" value={posterUrl} />

      <div className="space-y-6">
        <Alert state={state} />
        <div>
          <label htmlFor="title" className={label}>शीर्षक</label>
          <textarea id="title" name="title" rows={2} required maxLength={200} defaultValue={article?.title}
            className={`${field} headline text-[1.4rem]`} placeholder="खबर का शीर्षक" />
        </div>
        <div>
          <label htmlFor="summary" className={label}>सारांश (शीर्षक के नीचे दिखेगा)</label>
          <textarea id="summary" name="summary" rows={2} required maxLength={400} defaultValue={article?.summary} className={field} />
        </div>

        <fieldset>
          <legend className={label}>फोटो / वीडियो</legend>
          <div className="mb-3 inline-flex rounded-full bg-mist p-1" role="radiogroup">
            {(["image", "video", "youtube"] as const).map((t) => (
              <button key={t} type="button" role="radio" aria-checked={mediaType === t} onClick={() => switchType(t)}
                className="rounded-full px-4 py-1.5 text-[0.92rem] font-medium transition-colors aria-checked:bg-paper aria-checked:shadow-sm">
                {t === "image" ? "फोटो" : t === "video" ? "वीडियो फ़ाइल" : "YouTube"}
              </button>
            ))}
          </div>

          {mediaType === "youtube" ? (
            <div>
              <input type="url" value={ytInput} placeholder="https://youtu.be/…" className={field}
                onChange={(e) => {
                  setYtInput(e.target.value);
                  const id = youtubeId(e.target.value);
                  setMediaUrl(id ?? "");
                  setPosterUrl("");
                }} />
              {mediaUrl && (
                <div className="relative mt-3 aspect-video max-w-md overflow-hidden rounded-lg bg-mist">
                  <Image src={`https://i.ytimg.com/vi/${mediaUrl}/hqdefault.jpg`} alt="" fill sizes="448px" className="object-cover" />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <Uploader kind={mediaType === "video" ? "video" : "image"} value={mediaUrl} onChange={setMediaUrl} />
              {mediaType === "video" && (
                <div>
                  <p className="mb-1.5 text-[0.88rem] text-muted">थंबनेल फोटो (ज़रूरी नहीं)</p>
                  <Uploader kind="image" value={posterUrl} onChange={setPosterUrl} />
                </div>
              )}
            </div>
          )}
          <div className="mt-3">
            <label htmlFor="mediaAlt" className={label}>फोटो/वीडियो का विवरण</label>
            <input id="mediaAlt" name="mediaAlt" required maxLength={200} defaultValue={article?.mediaAlt} className={field}
              placeholder="जैसे: फ्लाईओवर पर चलते वाहन" />
          </div>
        </fieldset>

        <div>
          <label htmlFor="highlights" className={label}>मुख्य बातें (हर लाइन में एक, अधिकतम 6)</label>
          <textarea id="highlights" name="highlights" rows={3} defaultValue={article?.highlights.join("\n")} className={field} />
        </div>
        <div>
          <label htmlFor="body" className={label}>पूरी खबर (पैराग्राफ़ के बीच एक खाली लाइन छोड़ें)</label>
          <textarea id="body" name="body" rows={14} required defaultValue={article?.body} className={`${field} leading-relaxed`} />
        </div>
      </div>

      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <div className="space-y-5 rounded-xl border border-rule p-5">
          <div>
            <label htmlFor="category" className={label}>श्रेणी</label>
            <select id="category" name="category" required defaultValue={article?.category ?? ""} className={field}>
              <option value="" disabled>चुनें</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-3">
            <input type="checkbox" name="isBreaking" defaultChecked={article?.isBreaking} className="size-5 accent-red" />
            ब्रेकिंग पट्टी में दिखाएं
          </label>
          <label className="flex items-center gap-3">
            <input type="checkbox" name="isLive" defaultChecked={article?.isLive} className="size-5 accent-red" />
            लाइव टैग लगाएं
          </label>
          <div>
            <label htmlFor="byline" className={label}>लेखक का नाम</label>
            <input id="byline" name="byline" maxLength={80} defaultValue={article?.byline ?? defaultByline} className={field} />
          </div>
          <div>
            <label htmlFor="location" className={label}>जगह / डेस्क</label>
            <input id="location" name="location" maxLength={80} defaultValue={article?.location ?? ""} className={field} />
          </div>
          <div>
            <label htmlFor="tags" className={label}>टैग (कॉमा से अलग करें)</label>
            <input id="tags" name="tags" defaultValue={article?.tags.join(", ")} className={field} />
          </div>
          {!article && (
            <div>
              <label htmlFor="slug" className={label}>URL (अंग्रेज़ी में, ज़रूरी नहीं)</label>
              <input id="slug" name="slug" maxLength={80} pattern="[a-z0-9-]*" placeholder="flyover-khula" className={field} />
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <Submit name="intent" value="publish">{article?.status === "published" ? "अपडेट करें" : "प्रकाशित करें"}</Submit>
          <Submit name="intent" value="draft" variant="ghost">ड्राफ़्ट सेव करें</Submit>
        </div>
      </aside>
    </form>
  );
}

function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
  return m?.[1] ?? null;
}

function Uploader({ kind, value, onChange }: { kind: "image" | "video"; value: string; onChange: (url: string) => void }) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onFile(file: File) {
    setError(null);
    const max = kind === "video" ? 50 : 8;
    if (file.size > max * 1024 * 1024) return setError(`फ़ाइल ${max} MB से छोटी होनी चाहिए।`);
    setProgress(0);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
      const blob = await upload(`${kind}s/upload.${ext}`, file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        multipart: file.size > 8 * 1024 * 1024,
        onUploadProgress: (p) => setProgress(Math.round(p.percentage)),
      });
      onChange(blob.url);
    } catch {
      setError("अपलोड नहीं हुआ। फ़ाइल का प्रकार और साइज़ जांचें, फिर दोबारा कोशिश करें।");
    } finally {
      setProgress(null);
    }
  }

  return (
    <div>
      {value ? (
        <div className="relative max-w-md overflow-hidden rounded-lg bg-mist">
          {kind === "image" ? (
            <div className="relative aspect-[16/10]">
              <Image src={value} alt="" fill sizes="448px" className="object-cover" />
            </div>
          ) : (
            <video src={value} controls className="aspect-video w-full bg-black" />
          )}
          <button type="button" onClick={() => onChange("")}
            className="absolute right-2 top-2 rounded-full bg-black/70 px-3 py-1 text-sm text-white">
            बदलें
          </button>
        </div>
      ) : (
        <label className="flex h-36 max-w-md cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-rule text-center transition-colors hover:border-ink">
          <span className="font-medium">{progress !== null ? `अपलोड हो रहा है… ${progress}%` : kind === "image" ? "फोटो चुनें" : "वीडियो चुनें"}</span>
          <span className="text-[0.85rem] text-muted">{kind === "image" ? "JPG, PNG, WebP · 8 MB तक" : "MP4, WebM · 50 MB तक"}</span>
          <input type="file" className="sr-only" disabled={progress !== null}
            accept={kind === "image" ? "image/jpeg,image/png,image/webp,image/avif" : "video/mp4,video/webm"}
            onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
        </label>
      )}
      {error && <p role="alert" className="mt-2 text-[0.9rem] text-red-deep">{error}</p>}
    </div>
  );
}

/* ---------------- misc forms ---------------- */

export function DeleteButton() {
  return (
    <button type="submit" className="text-[0.9rem] text-red hover:underline"
      onClick={(e) => { if (!confirm("यह खबर हमेशा के लिए हट जाएगी। जारी रखें?")) e.preventDefault(); }}>
      हटाएं
    </button>
  );
}

export function ResetForm() {
  const [state, action] = useActionState(resetAll, undefined);
  return (
    <form action={action} className="space-y-3">
      <Alert state={state} />
      <p className="text-[0.92rem] text-muted">
        सभी खबरें और अपलोड की गई फ़ाइलें हमेशा के लिए हट जाएंगी। पुष्टि के लिए नीचे <b>RESET</b> लिखें।
      </p>
      <div className="flex gap-2">
        <input name="confirm" autoComplete="off" className={`${field} max-w-40`} aria-label="पुष्टि" />
        <Submit variant="ghost">सब हटाएं</Submit>
      </div>
    </form>
  );
}

export function NewUserForm() {
  const [state, action] = useActionState(createUser, undefined);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><Alert state={state} /></div>
      <div>
        <label htmlFor="name" className={label}>नाम</label>
        <input id="name" name="name" required className={field} />
      </div>
      <div>
        <label htmlFor="uemail" className={label}>ईमेल</label>
        <input id="uemail" name="email" type="email" required className={field} />
      </div>
      <div>
        <label htmlFor="upw" className={label}>पासवर्ड (कम से कम 10 अक्षर)</label>
        <input id="upw" name="password" type="password" minLength={10} autoComplete="new-password" required className={field} />
      </div>
      <div>
        <label htmlFor="role" className={label}>भूमिका</label>
        <select id="role" name="role" className={field} defaultValue="reporter">
          <option value="reporter">रिपोर्टर (अपनी खबरें)</option>
          <option value="admin">एडमिन (सब कुछ)</option>
        </select>
      </div>
      <div className="sm:col-span-2"><Submit>खाता बनाएं</Submit></div>
    </form>
  );
}
