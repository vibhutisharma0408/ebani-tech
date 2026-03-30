import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey_change_me';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;

  const currentPath = request.nextUrl.pathname;

  // Protect all API routes except login and setup
  if (currentPath.startsWith('/api/') && !currentPath.startsWith('/api/auth/login') && !currentPath.startsWith('/api/setup')) {
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
      const { payload } = await jwtVerify(token, secretKey);
      
      // Basic Role Checks for APIs based on path convention
      if (currentPath.startsWith('/api/super-admin') && payload.role !== 'super_admin') {
        return NextResponse.json({ error: 'Forbidden. Super Admin access required.' }, { status: 403 });
      }
      if (currentPath.startsWith('/api/admin') && payload.role !== 'super_admin' && payload.role !== 'admin') {
        return NextResponse.json({ error: 'Forbidden. Admin access required.' }, { status: 403 });
      }
      
    } catch (err) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
  }

  // Frontend route protection
  if (currentPath.startsWith('/dashboard')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      const { payload } = await jwtVerify(token, secretKey);

      // Redirect Super Admins from generic dashboard to specific one if needed
      if (currentPath === '/dashboard') {
        if (payload.role === 'super_admin') return NextResponse.redirect(new URL('/dashboard/super-admin', request.url));
        if (payload.role === 'admin') return NextResponse.redirect(new URL('/dashboard/admin', request.url));
        if (payload.role === 'user') return NextResponse.redirect(new URL('/dashboard/user', request.url));
      }

      // Enforce path correctness
      if (currentPath.startsWith('/dashboard/super-admin') && payload.role !== 'super_admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
      if (currentPath.startsWith('/dashboard/admin') && payload.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
      if (currentPath.startsWith('/dashboard/user') && payload.role !== 'user') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }

    } catch (err) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Redirect authenticated users away from login
  if (currentPath === '/login' || currentPath === '/') {
    if (token) {
      try {
        await jwtVerify(token, secretKey);
        return NextResponse.redirect(new URL('/dashboard', request.url));
      } catch (err) {
        // Invalid token, allow access to login
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/login', '/dashboard/:path*', '/api/:path*'],
};
