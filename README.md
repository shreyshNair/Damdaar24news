# दमदार 24 न्यूज़ — website + newsroom

Next.js 16 (Cache Components) · Neon Postgres · Vercel Blob · deployed on Vercel.

- Public site: `/`, `/{category}`, `/{category}/{story}`, `/search`
- Newsroom (admin): `/admin` — log in, write/edit/delete stories, upload photos and videos, manage the team

## Rolling storage (demo mode)

Stories older than `RETENTION_DAYS` (default **3**) are deleted automatically, along with their
uploaded files, every time someone saves a story. Admins can also wipe everything from the
dashboard ("नए दिन की शुरुआत" → type `RESET`). Set `RETENTION_DAYS` in Vercel env vars to change it.

## One-time setup

These create resources on your Vercel account, so run them yourself:

```powershell
vercel install neon --name damdaar24-db
```

```powershell
vercel blob create-store damdaar24-media --access public --yes
```

```powershell
vercel env pull .env.local --yes
```

Then create the tables, your admin login, and (optionally) the sample stories:

```powershell
npm run db:push
```

```powershell
npm run create-admin
```

```powershell
npm run seed
```

`create-admin` asks for name, email and password (hidden). Add reporters later from `/admin/team`.

## Run locally

```powershell
npm run dev
```

Open http://localhost:3000 and http://localhost:3000/admin.

## Deploy

Every push to `main` on GitHub deploys to production automatically. Pushes to other
branches get a preview URL. To deploy from your machine without pushing:

```powershell
vercel deploy --prod
```

After the first deploy, set `NEXT_PUBLIC_SITE_URL` (e.g. `https://damdaar24news.vercel.app` or your
custom domain) in Vercel → Project → Settings → Environment Variables, and redeploy, so share links
and Google see the right address.

## Roles

| Role | Can |
|---|---|
| रिपोर्टर (reporter) | Write, edit and delete **their own** stories |
| एडमिन (admin) | Everything, plus manage the team and reset all content |

## Security notes

- Passwords hashed with scrypt; sessions are random tokens stored only as SHA-256 hashes, in
  `httpOnly` cookies, valid for 7 days. Deactivating a user ends their sessions.
- Login is rate-limited (5 failures per email+IP per 15 minutes).
- Every admin page and server action re-checks the session in the database; `src/proxy.ts` is
  only a fast redirect.
- Uploads go browser → Vercel Blob with a 10-minute token issued only to signed-in staff,
  limited to JPG/PNG/WebP/AVIF (8 MB) and MP4/WebM (50 MB).
- Strict security headers (CSP, HSTS, frame-ancestors none, etc.) in `next.config.ts`.
