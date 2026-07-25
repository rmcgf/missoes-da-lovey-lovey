import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE_NAME = 'mission_session';

export function middleware(request: NextRequest) {
  const secret = process.env.SESSION_SECRET;
  const cookieValue = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  const authed = Boolean(secret) && cookieValue === secret;

  if (!authed) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dia/:path*'],
};
