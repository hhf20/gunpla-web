'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
  Award,
  BookOpen,
  ClipboardCheck,
  Factory,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  Trophy,
  UserCog,
  UserCircle,
  Users,
  X,
} from 'lucide-react'

import { Avatar, AvatarFallback } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'

interface AdminUser {
  id: string
  username: string
  email: string
  name?: string | null
  role: string
}

const navItems = [
  { href: '/admin', icon: LayoutDashboard, label: '控制台' },
  { href: '/admin/models', icon: Package, label: '模型管理' },
  { href: '/admin/works', icon: Image, label: '作品管理' },
  { href: '/admin/manufacturers', icon: Factory, label: '厂商管理' },
  { href: '/admin/encyclopedia', icon: BookOpen, label: '百科管理' },
  { href: '/admin/community', icon: Users, label: '社区管理' },
  { href: '/admin/reviews', icon: BookOpen, label: '审核中心' },
  { href: '/admin/model-submissions', icon: ClipboardCheck, label: '模型共建审核' },
  { href: '/admin/users', icon: UserCog, label: '用户管理' },
  { href: '/admin/contributors', icon: UserCircle, label: '贡献者' },
  { href: '/admin/levels', icon: Trophy, label: '等级管理' },
  { href: '/admin/titles', icon: Award, label: '称号管理' },
  { href: '/admin/settings', icon: Settings, label: '系统设置' },
]

function toAdminPath(pathname: string) {
  if (pathname === '/dashboard') return '/admin'
  if (pathname.startsWith('/dashboard/')) {
    return pathname.replace('/dashboard', '/admin')
  }
  return pathname
}

function getPageTitle(adminPathname: string) {
  const exactMatch = navItems.find((item) => adminPathname === item.href)
  if (exactMatch) {
    return exactMatch.label
  }

  const nestedMatch = navItems.find(
    (item) => item.href !== '/admin' && adminPathname.startsWith(`${item.href}/`)
  )

  return nestedMatch?.label || '后台管理'
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const adminPathname = toAdminPath(pathname)
  const isLoginPage = adminPathname === '/admin/login'

  const [user, setUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(!isLoginPage)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (isLoginPage) {
      return
    }

    let cancelled = false

    async function checkAuth() {
      try {
        const response = await fetch('/api/admin/auth/me')
        if (!response.ok) {
          router.push('/admin/login')
          return
        }

        const data = await response.json()
        if (!cancelled) {
          setUser(data.user ?? null)
        }
      } catch {
        router.push('/admin/login')
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void checkAuth()

    return () => {
      cancelled = true
    }
  }, [isLoginPage, router])

  async function handleLogout() {
    await fetch('/api/admin/auth/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  if (isLoginPage) {
    return <>{children}</>
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  const pageTitle = getPageTitle(adminPathname)

  return (
    <div className="admin-light min-h-screen bg-gray-50">
      <div className="border-b bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between">
          <span className="font-semibold">金屋藏胶后台</span>
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen((value) => !value)}>
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      <div className="flex">
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-64 border-r bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <div className="border-b p-6">
            <h1 className="text-xl font-bold">金屋藏胶</h1>
            <p className="mt-1 text-sm text-gray-500">后台管理中心</p>
          </div>

          <nav className="space-y-1 p-4">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive =
                adminPathname === item.href ||
                (item.href !== '/admin' && adminPathname.startsWith(`${item.href}/`))

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </aside>

        {sidebarOpen ? (
          <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
        ) : null}

        <main className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b bg-white px-6 py-4">
            <h2 className="text-lg font-semibold">{pageTitle}</h2>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{user.name?.[0] || user.username[0]}</AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline">{user.name || user.username}</span>
              </div>
              <Button variant="ghost" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                退出登录
              </Button>
            </div>
          </header>

          <div className="p-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
