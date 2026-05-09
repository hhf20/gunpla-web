'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { FormEvent, useMemo, useState } from 'react'

function mapRegisterError(error: string) {
  if (error === 'username already exists') {
    return '用户名已存在，请换一个再试。'
  }

  if (error === 'email already exists') {
    return '这个邮箱已经注册过了。'
  }

  if (error === 'Invalid input') {
    return '请根据下方提示修正注册信息。'
  }

  return error || '注册失败，请稍后重试。'
}

function extractFieldErrors(details?: {
  fieldErrors?: Record<string, string[] | undefined>
  formErrors?: string[]
}) {
  if (!details) {
    return []
  }

  const fieldMessages = Object.entries(details.fieldErrors || {}).flatMap(
    ([field, messages]) =>
      (messages || []).map((message) => {
        const fieldLabelMap: Record<string, string> = {
          username: '用户名',
          email: '邮箱',
          password: '密码',
          confirmPassword: '确认密码',
        }
        return `${fieldLabelMap[field] || field}：${message}`
      })
  )

  return [...fieldMessages, ...(details.formErrors || [])]
}

export default function RegisterClientPage() {
  const searchParams = useSearchParams()
  const redirect = useMemo(() => searchParams.get('redirect') || '/', [searchParams])

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<string[]>([])
  const [success, setSuccess] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setFieldErrors([])
    setSuccess('')

    if (form.password !== form.confirmPassword) {
      setError('两次输入的密码不一致。')
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await response.json()

      if (!response.ok) {
        setError(mapRegisterError(data.error))
        setFieldErrors(extractFieldErrors(data.details))
        return
      }

      setSuccess('注册成功，正在进入站内...')
      window.location.assign(redirect)
    } catch {
      setError('网络异常，请稍后重试。')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)] px-6 py-16">
      <div className="mx-auto max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">用户注册</h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          注册后即可参与社区、投稿内容，并提交模型共建资料。
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">用户名</label>
            <input
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">邮箱</label>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">密码</label>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">确认密码</label>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none"
              required
            />
          </div>

          {error ? <p className="text-sm text-red-400">{error}</p> : null}
          {fieldErrors.length > 0 ? (
            <ul className="space-y-1 text-sm text-red-300">
              {fieldErrors.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          ) : null}
          {success ? <p className="text-sm text-emerald-400">{success}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[var(--accent2)] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          >
            {loading ? '注册中...' : '注册'}
          </button>
        </form>

        <p className="mt-4 text-sm text-[var(--text-muted)]">
          已有账号？
          <Link href={`/login?redirect=${encodeURIComponent(redirect)}`} className="ml-1 text-[var(--accent2)] hover:underline">
            去登录
          </Link>
        </p>
      </div>
    </div>
  )
}
