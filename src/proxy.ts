import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic gate only: bounces visitors without a session cookie away from
 * /admin. The real check (valid, unexpired session in the DB) runs in every
 * admin page and server action via requireUser().
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  if (!req.cookies.has("d24_session")) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }
  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = {
  matcher: ["/admin/:path*"],
};
