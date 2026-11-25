import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

import { env } from '@/config/env';
import {
  DEFAULT_SIGNED_IN_PATH,
  LOGIN_PATH,
  isProtectedPath,
  isSignedOutOnlyPath,
  safeNextPath,
} from '@/config/routes';

/** Copies refreshed session cookies onto a redirect, so the refresh is not lost. */
function redirectWithCookies(url: URL, from: NextResponse): NextResponse {
  const redirect = NextResponse.redirect(url);
  for (const cookie of from.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

/**
 * Request proxy (Next 16's replacement for middleware): refreshes the Supabase session,
 * keeps signed-out users out of protected routes and signed-in users out of the auth pages.
 * This is a UX guard only; the API enforces authorization.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.supabaseUrl, env.supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // getClaims verifies the JWT (and refreshes an expired session); do not trust getSession here.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims.sub);
  const { pathname, search } = request.nextUrl;

  if (!signedIn && isProtectedPath(pathname)) {
    const url = new URL(LOGIN_PATH, request.url);
    url.searchParams.set('next', `${pathname}${search}`);
    return redirectWithCookies(url, response);
  }

  if (signedIn && isSignedOutOnlyPath(pathname)) {
    const next = safeNextPath(request.nextUrl.searchParams.get('next') ?? DEFAULT_SIGNED_IN_PATH);
    return redirectWithCookies(new URL(next, request.url), response);
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
};
