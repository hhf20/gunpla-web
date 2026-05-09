'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Bell, ChevronDown, Command, LogOut, Search } from 'lucide-react'

import { cn } from '@/lib/utils'

const navLinks = [
  { href: '/archive', label: '档案库' },
  { href: '/works', label: '作品库' },
  { href: '/encyclopedia', label: '百科' },
  { href: '/community', label: '社区' },
  { href: '/submit', label: '投稿' },
]

interface CurrentUser {
  id: string
  username: string
  title?: string | null
  level?: {
    name?: string | null
  } | null
}

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [loadingUser, setLoadingUser] = useState(true)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault()
        if (pathname === '/') {
          document.getElementById('hero-search')?.focus()
        } else {
          router.push('/search')
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [pathname, router])

  useEffect(() => {
    let cancelled = false

    async function loadUser() {
      try {
        const response = await fetch('/api/auth/me', { cache: 'no-store' })
        if (!response.ok) {
          if (!cancelled) setUser(null)
          return
        }

        const data = await response.json()
        if (!cancelled) setUser(data.user || null)
      } catch {
        if (!cancelled) setUser(null)
      } finally {
        if (!cancelled) setLoadingUser(false)
      }
    }

    void loadUser()
    return () => {
      cancelled = true
    }
  }, [pathname])

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.assign('/')
  }

  function handleSearchClick() {
    if (pathname === '/') {
      document.getElementById('hero-search')?.focus()
      return
    }
    router.push('/search')
  }

  return (
    <header
      className="sticky top-0 z-50 flex h-14 items-center gap-0 border-b border-[var(--border)] px-5"
      style={{
        background: 'rgba(9,9,11,0.88)',
        backdropFilter: 'blur(24px) saturate(200%)',
        WebkitBackdropFilter: 'blur(24px) saturate(200%)',
        boxShadow: '0 1px 0 rgba(255,255,255,0.04)',
      }}
    >
      <Link href="/" className="group mr-8 flex shrink-0 items-center gap-2.5">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-300"
          style={{
            background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent2) 100%)',
            boxShadow: '0 0 12px var(--accent-glow)',
          }}
          onMouseEnter={(event) => {
            event.currentTarget.style.boxShadow = '0 0 24px var(--accent-glow), 0 0 40px var(--accent2-glow)'
          }}
          onMouseLeave={(event) => {
            event.currentTarget.style.boxShadow = '0 0 12px var(--accent-glow)'
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-white">
            <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M12 8a3 3 0 100 6 3 3 0 000-6z" fill="currentColor" opacity="0.4" />
            <path d="M12 2v6m0 8v6M2 7l10 5m0 0l10-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="leading-tight">
          <div className="text-sm font-bold tracking-wide text-[var(--text-primary)] transition-colors group-hover:text-white">
            金屋藏胶
          </div>
          <div className="text-[9px] uppercase tracking-widest text-[var(--text-muted)]">
            Model Archive
          </div>
        </div>
      </Link>

      <nav className="hidden flex-1 items-center gap-0.5 md:flex">
        {navLinks.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'relative rounded-lg px-3.5 py-1.5 text-nav transition-all duration-200',
              pathname.startsWith(href)
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            )}
          >
            {pathname.startsWith(href) ? (
              <span
                className="absolute inset-0 rounded-lg"
                style={{
                  background: 'rgba(6,182,212,0.08)',
                  border: '1px solid rgba(6,182,212,0.15)',
                }}
              />
            ) : (
              <span
                className="absolute inset-0 rounded-lg opacity-0 transition-opacity duration-200 hover:opacity-100"
                style={{ background: 'rgba(255,255,255,0.03)' }}
              />
            )}
            <span className="relative">{label}</span>
          </Link>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          onClick={handleSearchClick}
          className="hidden items-center gap-2 rounded-lg border px-3 py-1.5 text-nav text-[var(--text-muted)] transition-all duration-200 hover:text-[var(--text-secondary)] lg:flex"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
          onMouseEnter={(event) => {
            event.currentTarget.style.borderColor = 'var(--border-hover)'
          }}
          onMouseLeave={(event) => {
            event.currentTarget.style.borderColor = 'var(--border)'
          }}
        >
          <Search size={13} />
          <span className="w-28 text-left">搜索模型...</span>
          <kbd className="flex items-center gap-0.5 rounded border border-[var(--border)] bg-[var(--bg-card2)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
            <Command size={10} />
            K
          </kbd>
        </button>

        <div className="mx-0.5 h-4 w-px bg-[var(--border)]" />

        <button
          className="relative rounded-lg p-2 text-[var(--text-tertiary)] transition-all duration-200 hover:bg-white/[0.04] hover:text-[var(--text-primary)]"
          title="通知"
        >
          <Bell size={16} />
          <span
            className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ring-2 ring-[var(--bg-base)]"
            style={{ background: 'var(--accent)' }}
          />
        </button>

        {loadingUser ? (
          <div className="ml-1 h-8 w-20 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }} />
        ) : user ? (
          <div className="ml-0.5 flex items-center gap-2 rounded-lg py-1 pl-2">
            <Link
              href={`/user/${user.id}`}
              className="flex items-center gap-2 rounded-lg px-1 py-0.5 transition-all duration-200 hover:bg-white/[0.04]"
            >
              <div className="relative">
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-[var(--text-primary)]"
                  style={{
                    background: 'linear-gradient(135deg, rgba(6,182,212,0.25), rgba(139,92,246,0.25))',
                    border: '1.5px solid rgba(255,255,255,0.12)',
                  }}
                >
                  {user.username.slice(0, 2).toUpperCase()}
                </div>
                <span
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-[var(--bg-base)]"
                  style={{ background: 'var(--success)' }}
                />
              </div>
              <div className="hidden text-left lg:block">
                <div className="text-[13px] font-medium leading-tight text-[var(--text-primary)]">{user.username}</div>
                <div className="text-[11px] leading-tight text-[var(--text-muted)]">
                  {user.title || user.level?.name || '社区用户'}
                </div>
              </div>
            </Link>
            <Link
              href={`/user/${user.id}`}
              className="hidden rounded-lg px-2 py-1.5 text-[11px] text-[var(--text-muted)] transition-all duration-200 hover:bg-white/[0.04] hover:text-[var(--text-primary)] lg:block"
            >
              我的内容
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-lg p-1.5 text-[var(--text-muted)] transition-all duration-200 hover:bg-white/[0.04] hover:text-[var(--error)]"
              title="退出登录"
            >
              <LogOut size={13} />
            </button>
            <ChevronDown size={13} className="hidden text-[var(--text-muted)] lg:block" />
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <Link
              href={`/login?redirect=${encodeURIComponent(pathname || '/')}`}
              className="rounded-lg px-3 py-1.5 text-sm text-[var(--text-secondary)] transition-all duration-200 hover:bg-white/[0.04] hover:text-[var(--text-primary)]"
            >
              登录
            </Link>
            <Link
              href={`/register?redirect=${encodeURIComponent(pathname || '/')}`}
              className="relative overflow-hidden rounded-lg px-3 py-1.5 text-sm font-semibold text-white transition-all duration-200 hover:shadow-[0_0_16px_var(--accent2-glow)]"
              style={{ background: 'linear-gradient(135deg, var(--accent2-dim) 0%, var(--accent2) 100%)' }}
            >
              注册
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}
