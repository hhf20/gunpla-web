'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, Database, Factory, Image, Layers, Star } from 'lucide-react'

import { cn } from '@/lib/utils'

const sideNav = [
  { href: '/archive', icon: Database, label: '档案' },
  { href: '/works', icon: Image, label: '作品' },
  { href: '/encyclopedia', icon: BookOpen, label: '百科' },
  { href: '/submit', icon: Star, label: '投稿' },
  { href: '/manufacturers', icon: Factory, label: '厂商' },
  { href: '/rankings', icon: Layers, label: '排行' },
]

export default function SideNav() {
  const pathname = usePathname()

  return (
    <aside
      className="w-[62px] shrink-0 border-r border-[var(--border)] py-3"
      style={{
        background: 'var(--bg-card)',
        minHeight: 'calc(100vh - 52px)',
      }}
    >
      <div className="flex flex-col items-center gap-1">
        {sideNav.map(({ href, icon: Icon, label }) => {
          const isActive = pathname.startsWith(href)

          return (
            <Link
              key={href}
              href={href}
              title={label}
              className={cn(
                'group relative flex h-10 w-10 flex-col items-center justify-center gap-0.5 rounded-lg transition-all duration-200',
                isActive
                  ? 'bg-[var(--accent)]/10 text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:bg-white/[0.04] hover:text-[var(--text-secondary)]'
              )}
            >
              <Icon
                size={18}
                strokeWidth={isActive ? 2 : 1.5}
                className={cn('transition-all duration-200', isActive && 'text-[var(--accent)]')}
              />
              <span
                className={cn(
                  'text-[9px] leading-none tracking-wide transition-colors duration-200',
                  isActive ? 'font-semibold text-[var(--accent)]' : 'font-medium'
                )}
              >
                {label}
              </span>
              {isActive ? (
                <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[var(--accent)]" />
              ) : null}
            </Link>
          )
        })}
      </div>
    </aside>
  )
}
