import { NextRequest, NextResponse } from 'next/server'

import { ADMIN_COOKIE_NAME, verifyJWT } from '@/lib/auth'

const ADMIN_PUBLIC_ROUTES = new Set(['/admin/login'])
const ADMIN_PUBLIC_API_ROUTES = new Set(['/api/admin/auth/login'])

function toAdminPath(pathname: string) {
  if (pathname === '/dashboard') return '/admin'
  if (pathname.startsWith('/dashboard/')) {
    return pathname.replace('/dashboard', '/admin')
  }
  return pathname
}

function toDashboardPath(pathname: string) {
  if (pathname === '/admin') return '/dashboard'
  if (pathname.startsWith('/admin/')) {
    return pathname.replace('/admin', '/dashboard')
  }
  return pathname
}

function buildAdminLoginUrl(request: NextRequest) {
  const loginUrl = new URL('/admin/login', request.url)
  loginUrl.searchParams.set('redirect', request.nextUrl.pathname)
  return loginUrl
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) {
    return NextResponse.redirect(new URL(`${toAdminPath(pathname)}${search}`, request.url))
  }

  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/')
  const isAdminApi = pathname.startsWith('/api/admin/')

  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next()
  }

  if (ADMIN_PUBLIC_ROUTES.has(pathname) || ADMIN_PUBLIC_API_ROUTES.has(pathname)) {
    if (isAdminPage) {
      return NextResponse.rewrite(new URL(toDashboardPath(pathname), request.url))
    }
    return NextResponse.next()
  }

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value
  if (!token) {
    if (isAdminApi) {
      return NextResponse.json({ error: '未登录或会话已过期' }, { status: 401 })
    }
    return NextResponse.redirect(buildAdminLoginUrl(request))
  }

  const payload = verifyJWT(token)
  if (!payload) {
    if (isAdminApi) {
      return NextResponse.json({ error: '会话已过期，请重新登录' }, { status: 401 })
    }
    return NextResponse.redirect(buildAdminLoginUrl(request))
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-admin-user-id', payload.userId)
  requestHeaders.set('x-admin-username', payload.username)
  requestHeaders.set('x-admin-role', payload.role)

  if (isAdminApi) {
    return NextResponse.next({
      request: { headers: requestHeaders },
    })
  }

  return NextResponse.rewrite(new URL(toDashboardPath(pathname), request.url), {
    request: { headers: requestHeaders },
  })
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*', '/api/admin/:path*'],
}
