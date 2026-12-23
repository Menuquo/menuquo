import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { signToken, verifyToken } from '@/lib/auth/session';

const PROTECTED_PREFIXES = ['/dashboard', '/partner', '/admin', '/onboarding'];

function isProtected(pathname: string) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

// Build the sign-in redirect from the host the client actually reached (the
// Host header / x-forwarded-*), not `request.url`, which in some dev setups
// reflects the bound socket address (0.0.0.0) rather than the public host.
function signInUrl(request: NextRequest, pathname: string) {
  const host =
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    request.nextUrl.host;
  const proto =
    request.headers.get('x-forwarded-proto') ||
    (request.nextUrl.protocol === 'https:' ? 'https' : 'http');
  const url = new URL('/sign-in', `${proto}://${host}`);
  url.searchParams.set('next', pathname);
  return url;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('session');
  const protectedRoute = isProtected(pathname);

  if (protectedRoute && !sessionCookie) {
    return NextResponse.redirect(signInUrl(request, pathname));
  }

  const res = NextResponse.next();

  if (sessionCookie && request.method === 'GET') {
    try {
      const parsed = await verifyToken(sessionCookie.value);
      const expiresInOneDay = new Date(Date.now() + 24 * 60 * 60 * 1000);

      res.cookies.set({
        name: 'session',
        value: await signToken({
          user: parsed.user,
          expires: expiresInOneDay.toISOString(),
        }),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        expires: expiresInOneDay,
      });
    } catch {
      res.cookies.delete('session');
      if (protectedRoute) {
        return NextResponse.redirect(signInUrl(request, pathname));
      }
    }
  }

  return res;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
  runtime: 'nodejs',
};
