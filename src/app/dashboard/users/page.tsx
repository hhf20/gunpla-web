'use client'

import { useEffect, useMemo, useState } from 'react'
import { Loader2, RefreshCw, Search, Shield, UserCog, UserX } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/input'

interface UserItem {
  id: string
  username: string
  email: string
  avatar?: string | null
  score: number
  totalScore: number
  contributions: number
  reviews: number
  collections: number
  works: number
  title?: string | null
  isActive: boolean
  isAdmin: boolean
  createdAt: string
  level?: {
    name: string
    badge: string
    color: string
  } | null
}

async function requestUsers(search: string) {
  const query = new URLSearchParams({
    limit: '100',
    ...(search ? { search } : {}),
  })
  const response = await fetch(`/api/admin/users?${query.toString()}`, {
    cache: 'no-store',
  })
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || '获取用户失败')
  }
  return data.users as UserItem[]
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [savingId, setSavingId] = useState<string | null>(null)

  async function loadUsers(keyword = search) {
    const items = await requestUsers(keyword)
    setUsers(items)
  }

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const items = await requestUsers('')
        if (!cancelled) {
          setUsers(items)
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : '获取用户失败')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void init()

    return () => {
      cancelled = true
    }
  }, [])

  async function refresh() {
    setRefreshing(true)
    try {
      await loadUsers()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '刷新失败')
    } finally {
      setRefreshing(false)
    }
  }

  async function updateUser(id: string, payload: Partial<Pick<UserItem, 'isActive' | 'isAdmin'>>) {
    setSavingId(id)
    try {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || '更新用户失败')
      }
      await loadUsers()
      toast.success('用户状态已更新')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '更新用户失败')
    } finally {
      setSavingId(null)
    }
  }

  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((item) => item.isActive).length,
      admins: users.filter((item) => item.isAdmin).length,
    }),
    [users]
  )

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">用户管理</h1>
        <p className="text-gray-500">管理 Web 端用户账号、启用状态和管理员权限。</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="用户总数" value={stats.total} icon={<UserCog className="h-5 w-5 text-blue-500" />} />
        <StatCard label="启用中" value={stats.active} icon={<Shield className="h-5 w-5 text-emerald-500" />} />
        <StatCard label="管理员" value={stats.admins} icon={<UserX className="h-5 w-5 text-amber-500" />} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>用户列表</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="搜索用户名、邮箱、称号"
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => void loadUsers()} disabled={refreshing}>
                搜索
              </Button>
              <Button variant="outline" onClick={() => void refresh()} disabled={refreshing}>
                {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                刷新
              </Button>
            </div>
          </div>

          {users.length === 0 ? (
            <EmptyState type="data" description="当前没有匹配的用户。" />
          ) : (
            <div className="divide-y rounded-lg border">
              {users.map((user) => (
                <div key={user.id} className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-gray-900">{user.username}</span>
                      <Badge variant={user.isActive ? 'accent' : 'destructive'}>
                        {user.isActive ? '启用中' : '已停用'}
                      </Badge>
                      <Badge variant={user.isAdmin ? 'gold' : 'secondary'}>
                        {user.isAdmin ? '管理员' : '普通用户'}
                      </Badge>
                      {user.level?.name ? <Badge variant="outline">{user.level.name}</Badge> : null}
                    </div>
                    <div className="mt-1 text-sm text-gray-500">{user.email}</div>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-500">
                      <span>贡献 {user.contributions}</span>
                      <span>作品 {user.works}</span>
                      <span>收藏 {user.collections}</span>
                      <span>积分 {user.score}</span>
                      <span>注册于 {new Date(user.createdAt).toLocaleDateString('zh-CN')}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={savingId === user.id}
                      onClick={() => void updateUser(user.id, { isActive: !user.isActive })}
                    >
                      {savingId === user.id ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      {user.isActive ? '停用' : '启用'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={savingId === user.id}
                      onClick={() => void updateUser(user.id, { isAdmin: !user.isAdmin })}
                    >
                      {user.isAdmin ? '取消管理员' : '设为管理员'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">{label}</p>
            <p className="mt-2 text-3xl font-bold">{value}</p>
          </div>
          <div className="rounded-lg bg-gray-50 p-3">{icon}</div>
        </div>
      </CardContent>
    </Card>
  )
}
