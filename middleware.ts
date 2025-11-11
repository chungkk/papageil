import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isAdminRoute = req.nextUrl.pathname.startsWith('/admin');

    // Check if accessing admin routes
    if (isAdminRoute) {
      // Only allow admin users
      if (token?.role !== 'admin') {
        return NextResponse.redirect(new URL('/', req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Allow access to login/register pages for everyone
        if (
          req.nextUrl.pathname.startsWith('/login') ||
          req.nextUrl.pathname.startsWith('/register')
        ) {
          return true;
        }

        // Require authentication for protected routes
        if (
          req.nextUrl.pathname.startsWith('/admin') ||
          req.nextUrl.pathname.startsWith('/profile') ||
          req.nextUrl.pathname.startsWith('/settings')
        ) {
          return !!token;
        }

        return true;
      },
    },
  }
);

// Specify which routes this middleware should run on
export const config = {
  matcher: [
    '/admin/:path*',
    '/profile/:path*',
    '/settings/:path*',
    '/api/lessons/:path*',
    '/api/files/:path*',
  ],
};
