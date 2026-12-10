import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { decideRoute, isAdminHost } from '@/lib/routing';

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get('host') || '';

  // Which site is this? (anyisrael.com, portfolio.…, admin.…, old links)
  const route = decideRoute(host, pathname);
  if (route.kind === 'redirect') {
    const to = new URL(route.to, request.url);
    if (!to.search) to.search = search; // keep ?next=… etc.
    return NextResponse.redirect(to, route.status);
  }

  // The admin page actually being served, whatever the address bar says.
  const target = route.kind === 'rewrite' ? route.path : pathname;
  const isAdminPage = /^\/admin(\/|$)/.test(target);

  let response: NextResponse;
  if (route.kind === 'rewrite') {
    const url = request.nextUrl.clone();
    url.pathname = route.path;
    response = NextResponse.rewrite(url, { request: { headers: request.headers } });
  } else {
    response = NextResponse.next({ request: { headers: request.headers } });
  }

  // Keep the admin out of search engines.
  if (isAdminHost(host) || isAdminPage) response.headers.set('X-Robots-Tag', 'noindex, nofollow');

  // Public pages and the login page itself need no session.
  if (!isAdminPage || target === '/admin/login') return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  // getUser() verifies the session with Supabase (getSession only trusts the cookie).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // On admin.anyisrael.com the address bar shows /projects; elsewhere /admin/projects.
  const loginPath = isAdminHost(host) && route.kind === 'rewrite' ? '/login' : '/admin/login';

  if (!user) {
    const loginUrl = new URL(loginPath, request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Signed in isn't enough — the account must be flagged as admin.
  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (isAdmin !== true) {
    const loginUrl = new URL(loginPath, request.url);
    loginUrl.searchParams.set('error', 'not_admin');
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  // Everything except Next's static files; decideRoute skips /api and files itself.
  matcher: ['/((?!_next/static|_next/image).*)'],
};
