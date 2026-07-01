import { NextResponse } from 'next/server';
import { withAuth } from 'next-auth/middleware';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Check roles and restrict paths
    if (path.startsWith('/vendor') && token?.role !== 'VENDOR') {
      return NextResponse.redirect(new URL('/login/vendor', req.url));
    }

    if (path.startsWith('/teacher') && token?.role !== 'TEACHER') {
      return NextResponse.redirect(new URL('/login/teacher', req.url));
    }

    if (path.startsWith('/admin') && token?.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login/admin', req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: [
    '/vendor/:path*',
    '/teacher/:path*',
    '/admin/:path*',
  ],
};
