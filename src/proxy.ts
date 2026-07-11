import { NextResponse } from "next/server";
import { auth } from "@/auth";

const PUBLIC_PATHS = ["/login"];

/**
 * Auth.js rewrites `req.nextUrl`/`req.url` to whatever `AUTH_URL`/`NEXTAUTH_URL`
 * is set to when that env var is present (see next-auth/lib/env.js:
 * `reqWithEnvURL`), even though we never set it in production. If that var is
 * ever accidentally set to a stale/wrong value (e.g. a local dev URL), every
 * redirect built from `req.nextUrl` would point at the wrong host and loop
 * between /login and /dashboard forever. Build redirects from the original
 * request headers instead, which Vercel always sets to the real public host.
 */
function getRequestOrigin(req: Request) {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const host = forwardedHost ?? req.headers.get("host");
  const protocol = req.headers.get("x-forwarded-proto") ?? "https";
  if (host) return `${protocol}://${host}`;
  return new URL(req.url).origin;
}

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const origin = getRequestOrigin(req);
  const pathname = req.nextUrl.pathname;
  const isPublicPath = PUBLIC_PATHS.includes(pathname);

  if (!isLoggedIn && !isPublicPath) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoggedIn && isPublicPath) {
    return NextResponse.redirect(new URL("/dashboard", origin));
  }
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
