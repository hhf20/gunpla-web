'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { FormEvent, useMemo, useState } from 'react'

function mapLoginError(error: string) {
  if (error === 'Invalid credentials') {
    return '用户名、邮箱或密码不正确'
  }

  if (error === 'Invalid input') {
    return '请完整填写登录信息'
  }

  return error || '登录失败，请稍后重试'
}

export default function LoginClientPage() {
  const searchParams = useSearchParams()
  const redirect = useMemo(() => searchParams.get('redirect') || '/', [searchParams])

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()
      if (!response.ok) {
        setError(mapLoginError(data.error))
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
    <div className="min-h-screen bg-[var(--bg-base)] px-6 py-16">
      <div className="mx-auto max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">用户登录</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          登录后可发布社区内容、投稿文章和提交模型资料。
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">用户名或邮箱</label>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">密码</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none"
              required
            />
          </div>

          {error ? <p className="text-sm text-red-400">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[var(--accent2)] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          >
            {loading ? '登录中...' : '登录'}
          </button>
        </form>

        <p className="mt-4 text-sm text-[var(--text-muted)]">
          还没有账号？
          <Link href={`/register?redirect=${encodeURIComponent(redirect)}`} className="ml-1 text-[var(--accent2)] hover:underline">
            立即注册
          </Link>
        </p>
      </div>
    </div>
  )
}
