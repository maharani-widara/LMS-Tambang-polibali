import { NextResponse } from "next/server";
import { auth } from "@/auth";

const PUBLIC_PATHS = ["/login", "/"];

/**
 * Auth.js rewrites `req.nextUrl`/`req.url` to whatever `AUTH_URL`/`NEXTAUTH_URL`
 * is set to when that env var is present (see next-auth/lib/env.js:
 * `reqWithEnvURL`), even though we never set it in production. Build redirects
 * from the original request headers instead, which Vercel always sets to the
 * real public host, so a stale/wrong env var can never point a redirect at the
 * wrong origin.
 */
function getRequestOrigin(req: Request) {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const host = forwardedHost ?? req.headers.get("host");
  const protocol = req.headers.get("x-forwarded-proto") ?? "https";
  if (host) return `${protocol}://${host}`;
  return new URL(req.url).origin;
}

/**
 * Route protection here is intentionally ONE-DIRECTIONAL.
 *
 * We only ever redirect *unauthenticated* requests on protected routes to
 * `/login`. We deliberately do NOT redirect authenticated users away from
 * `/login` in middleware.
 *
 * Why: the app evaluates the session in two independent layers —
 *   1. this middleware, via `req.auth`, and
 *   2. the `(app)` layout's `requireSession()`, via `auth()` in a Server
 *      Component.
 * If those two ever disagree about whether the user is logged in (which does
 * happen in production — e.g. cookie/secret/host quirks, or a misconfigured
 * AUTH_URL/NEXTAUTH_URL), then a redirect *into* `/dashboard` from here plus a
 * redirect *back to* `/login` from the layout forms an infinite loop, and the
 * browser reports ERR_TOO_MANY_REDIRECTS on whatever URL it happens to be on
 * (even `/login` itself).
 *
 * Keeping `/login` a terminal route — nothing ever redirects *out* of it in
 * middleware — makes such a cycle structurally impossible, whatever the two
 * layers happen to believe. The only cost is that an already-logged-in user
 * who manually opens `/login` sees the login form instead of being bounced to
 * the dashboard; after they submit (or hit any protected route) they land in
 * the app as normal.
 */
export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const pathname = req.nextUrl.pathname;
  const isPublicPath = PUBLIC_PATHS.includes(pathname);

  if (!isLoggedIn && !isPublicPath) {
    const loginUrl = new URL("/login", getRequestOrigin(req));
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
