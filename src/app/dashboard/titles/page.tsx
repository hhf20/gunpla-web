'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Award, Crown, Edit, Gem, Plus, Sparkles, Star, Trash2 } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from 'sonner'

interface UserTitle {
  id: string
  name: string
  description: string
  badge: string
  color: string
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  autoUnlock: boolean
  unlockScore: number | null
  isActive: boolean
  unlockedByCount: number
}

const rarityConfig = {
  common: { label: '普通', color: 'bg-gray-100 text-gray-700', icon: Star },
  rare: { label: '稀有', color: 'bg-blue-100 text-blue-700', icon: Sparkles },
  epic: { label: '史诗', color: 'bg-purple-100 text-purple-700', icon: Gem },
  legendary: { label: '传说', color: 'bg-yellow-100 text-yellow-700', icon: Crown },
}

async function requestTitles() {
  const response = await fetch('/api/admin/titles')
  const data = await response.json()
  return data.titles || []
}

export default function TitlesManagePage() {
  const router = useRouter()
  const [titles, setTitles] = useState<UserTitle[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const items = await requestTitles()
        if (!cancelled) {
          setTitles(items)
        }
      } catch {
        toast.error('获取称号列表失败')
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

  async function refreshTitles() {
    try {
      setTitles(await requestTitles())
    } catch {
      toast.error('刷新称号列表失败')
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('确定要删除这个称号吗？已解锁该称号的用户会失去它。')) return

    try {
      const response = await fetch(`/api/admin/titles/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        toast.error('删除失败')
        return
      }

      toast.success('称号已删除')
      void refreshTitles()
    } catch {
      toast.error('删除失败')
    }
  }

  const stats = useMemo(
    () => ({
      total: titles.length,
      common: titles.filter((title) => title.rarity === 'common').length,
      rare: titles.filter((title) => title.rarity === 'rare').length,
      epic: titles.filter((title) => title.rarity === 'epic').length,
      legendary: titles.filter((title) => title.rarity === 'legendary').length,
      autoUnlock: titles.filter((title) => title.autoUnlock).length,
    }),
    [titles]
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">称号管理</h1>
          <p className="text-gray-500">配置用户称号体系。</p>
        </div>
        <Button onClick={() => router.push('/dashboard/titles/new')}>
          <Plus className="mr-2 h-4 w-4" />
          新建称号
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold">{stats.total}</div><div className="text-sm text-gray-500">称号总数</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-gray-600">{stats.common}</div><div className="text-sm text-gray-500">普通</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-blue-600">{stats.rare}</div><div className="text-sm text-gray-500">稀有</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-purple-600">{stats.epic}</div><div className="text-sm text-gray-500">史诗</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-yellow-600">{stats.legendary}</div><div className="text-sm text-gray-500">传说</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold">{stats.autoUnlock}</div><div className="text-sm text-gray-500">自动解锁</div></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>称号列表</CardTitle>
        </CardHeader>
        <CardContent>
          {titles.length === 0 ? (
            <EmptyState
              type="data"
              description="暂无称号配置"
              action={{ label: '创建第一个称号', onClick: () => router.push('/dashboard/titles/new') }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {titles.map((title) => {
                const rarity = rarityConfig[title.rarity]
                const Icon = rarity.icon

                return (
                  <div
                    key={title.id}
                    className={`rounded-lg border-2 p-4 transition-all hover:shadow-md ${title.isActive ? 'border-gray-200' : 'border-gray-100 opacity-60'}`}
                    style={{ borderLeftWidth: '6px', borderLeftColor: title.color }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div
                          className="flex h-12 w-12 items-center justify-center rounded-xl text-xl shadow-md"
                          style={{ backgroundColor: `${title.color}20`, color: title.color }}
                        >
                          {title.badge}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{title.name}</span>
                            <Badge className={rarity.color}>
                              <Icon className="mr-1 h-3 w-3" />
                              {rarity.label}
                            </Badge>
                            {!title.isActive ? <Badge variant="outline" className="text-gray-400">已禁用</Badge> : null}
                          </div>
                          <div className="mt-1 text-xs text-gray-500">{title.description}</div>
                          <div className="mt-2 flex items-center gap-3 text-xs">
                            {title.autoUnlock ? (
                              <span className="flex items-center gap-1 text-green-600">
                                <Award className="h-3 w-3" />
                                自动解锁{title.unlockScore ? ` (${title.unlockScore}分)` : ''}
                              </span>
                            ) : (
                              <span className="text-amber-600">手动授予</span>
                            )}
                            <span className="text-gray-400">{title.unlockedByCount} 人拥有</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => router.push(`/dashboard/titles/${title.id}`)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(title.id)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
