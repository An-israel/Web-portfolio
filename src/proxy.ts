import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { decideRoute } from '@/lib/routing';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get('host') || '';

  // Which site is this? (anyisrael.com vs portfolio.anyisrael.com, old links)
  const route = decideRoute(host, pathname);
  if (route.kind === 'redirect') {
    const to = /^https?:\/\//.test(route.to) ? new URL(route.to) : new URL(route.to, request.url);
    if (!/^https?:\/\//.test(route.to)) to.search = request.nextUrl.search;
    return NextResponse.redirect(to, route.status);
  }
  if (route.kind === 'rewrite') {
    const url = request.nextUrl.clone();
    url.pathname = route.path;
    return NextResponse.rewrite(url);
  }

  // Only protect /admin routes (not /admin/login itself)
  if (!pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  // Allow login page through
  if (pathname === '/admin/login') {
    return NextResponse.next();
  }

  // Create a response to mutate cookies on
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // getUser() verifies the session with Supabase (getSession only trusts the cookie).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Signed in isn't enough — the account must be flagged as admin.
  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (isAdmin !== true) {
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('error', 'not_admin');
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  // Everything except Next's static files; decideRoute skips /api and files itself.
  matcher: ['/((?!_next/static|_next/image).*)'],
};
