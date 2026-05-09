'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AlertCircle, Loader2, Lock, User } from 'lucide-react'

export default function AdminLoginClient({ redirect }: { redirect: string }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || '用户名或密码错误')
        return
      }

      window.location.assign(redirect)
    } catch {
      setError('网络异常，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden"
      style={{ background: 'var(--bg-base)' }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 60% 50% at 50% 0%, rgba(6,182,212,0.08) 0%, transparent 60%),
            radial-gradient(ellipse 40% 40% at 80% 80%, rgba(139,92,246,0.06) 0%, transparent 60%)
          `,
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg,transparent,transparent 49px,rgba(255,255,255,0.5) 50px),repeating-linear-gradient(90deg,transparent,transparent 49px,rgba(255,255,255,0.5) 50px)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-md px-6">
        <div className="mb-10 text-center">
          <div
            className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl"
            style={{
              background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
              boxShadow: '0 0 30px rgba(6,182,212,0.3)',
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-white">
              <path d="M12 2L2 7v10l10 5 10-5V7L12 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M12 8a3 3 0 100 6 3 3 0 000-6z" fill="currentColor" opacity="0.4" />
            </svg>
          </div>
          <h1 className="mb-1 text-2xl font-bold text-[var(--text-primary)]">金屋藏胶</h1>
          <p className="text-[13px] text-[var(--text-muted)]">后台管理中心</p>
        </div>

        <div
          className="overflow-hidden rounded-2xl border border-[var(--border)]"
          style={{ background: 'var(--bg-card)', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}
        >
          <div className="px-8 py-8">
            <h2 className="mb-6 text-base font-semibold text-[var(--text-primary)]">管理员登录</h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[12px] font-medium text-[var(--text-muted)]">用户名</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    placeholder="请输入用户名"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    required
                    autoComplete="username"
                    className="w-full rounded-xl border py-2.5 pl-10 pr-4 text-[13px] text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]/50"
                    style={{ background: 'var(--bg-input)', borderColor: 'var(--border)' }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[12px] font-medium text-[var(--text-muted)]">密码</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="password"
                    placeholder="请输入密码"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    autoComplete="current-password"
                    className="w-full rounded-xl border py-2.5 pl-10 pr-4 text-[13px] text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]/50"
                    style={{ background: 'var(--bg-input)', borderColor: 'var(--border)' }}
                  />
                </div>
              </div>

              {error ? (
                <div
                  className="flex items-center gap-2 rounded-xl border border-red-500/20 px-4 py-2.5 text-[12px] text-red-400"
                  style={{ background: 'rgba(239,68,68,0.08)' }}
                >
                  <AlertCircle size={14} className="shrink-0" />
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl py-2.5 text-[13px] font-semibold text-white transition-all duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent2))' }}
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin" />
                    登录中...
                  </span>
                ) : (
                  '登录'
                )}
              </button>
            </form>
          </div>

          <div className="border-t border-[var(--border)] px-8 py-4 text-center">
            <Link href="/" className="text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]">
              返回前台首页
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-[11px] text-[var(--text-muted)]">
          后台默认账号：admin / admin123
        </p>
      </div>
    </div>
  )
}
