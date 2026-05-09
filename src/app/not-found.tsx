'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Home, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export default function NotFoundPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* 404 Illustration */}
        <div className="relative mb-8">
          <div className="text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-slate-700 to-slate-900 select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[var(--accent2)]/20 to-cyan-500/20 border border-[var(--accent2)]/30 flex items-center justify-center backdrop-blur-sm">
              <svg
                width="48"
                height="48"
                viewBox="0 0 60 60"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-[var(--accent2)]"
              >
                <rect x="18" y="8" width="24" height="18" rx="3" />
                <circle cx="26" cy="17" r="3" fill="currentColor" opacity="0.5" />
                <circle cx="36" cy="17" r="3" fill="currentColor" opacity="0.5" />
                <path d="M22 26 L16 40 L16 52" strokeLinecap="round" />
                <path d="M38 26 L44 40 L44 52" strokeLinecap="round" />
                <rect x="20" y="26" width="20" height="16" rx="3" />
                <line x1="15" y1="15" x2="8" y2="8" strokeLinecap="round" />
                <line x1="45" y1="15" x2="52" y2="8" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-white mb-3">页面未找到</h1>
        <p className="text-slate-400 mb-8">
          抱歉，您访问的页面不存在或已被移除。
          <br />
          请检查网址是否正确，或返回首页继续浏览。
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="w-full sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回上一页
          </Button>
          <Button
            onClick={() => router.push('/')}
            className="w-full sm:w-auto bg-[var(--accent2)] hover:bg-[var(--accent2)]/90"
          >
            <Home className="h-4 w-4 mr-2" />
            返回首页
          </Button>
        </div>

        {/* Quick Links */}
        <div className="mt-12 pt-8 border-t border-[var(--border)]">
          <p className="text-xs text-slate-500 mb-4">您可能想访问：</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { label: '模型档案', href: '/archive' },
              { label: '作品库', href: '/works' },
              { label: '百科', href: '/encyclopedia' },
              { label: '社区', href: '/community' },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 bg-[var(--bg-card)] border border-[var(--border)] hover:text-[var(--accent2)] hover:border-[var(--accent2)]/30 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
