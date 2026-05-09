'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Crown, Edit, Plus, Sparkles, Star, Trash2, Trophy } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from 'sonner'

interface UserLevel {
  id: string
  order: number
  name: string
  title: string
  description: string
  badge: string
  color: string
  effect: string | null
  minScore: number
  maxScore: number | null
  isActive: boolean
  unlockTitle?: {
    name: string
    badge: string
  }
}

const effectLabels: Record<string, string> = {
  glow: '发光',
  flame: '火焰',
  rainbow: '彩虹',
  legendary: '传说',
}

async function requestLevels() {
  const response = await fetch('/api/admin/levels')
  const data = await response.json()
  return data.levels || []
}

export default function LevelsManagePage() {
  const router = useRouter()
  const [levels, setLevels] = useState<UserLevel[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const items = await requestLevels()
        if (!cancelled) {
          setLevels(items)
        }
      } catch {
        toast.error('获取等级列表失败')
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

  async function refreshLevels() {
    try {
      setLevels(await requestLevels())
    } catch {
      toast.error('刷新等级列表失败')
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('确定要删除这个等级吗？')) return

    try {
      const response = await fetch(`/api/admin/levels/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        toast.error('删除失败')
        return
      }

      toast.success('等级已删除')
      void refreshLevels()
    } catch {
      toast.error('删除失败')
    }
  }

  const sortedLevels = useMemo(() => [...levels].sort((a, b) => a.order - b.order), [levels])

  function getRarityColor(order: number) {
    if (order >= 10) return 'bg-gradient-to-r from-yellow-400 to-amber-600'
    if (order >= 7) return 'bg-gradient-to-r from-purple-400 to-pink-600'
    if (order >= 4) return 'bg-gradient-to-r from-blue-400 to-cyan-600'
    return 'bg-gradient-to-r from-gray-300 to-gray-500'
  }

  function getLevelIcon(order: number) {
    if (order >= 10) return <Crown className="h-5 w-5 text-yellow-500" />
    if (order >= 7) return <Sparkles className="h-5 w-5 text-purple-500" />
    if (order >= 4) return <Star className="h-5 w-5 text-blue-500" />
    return <Trophy className="h-5 w-5 text-gray-500" />
  }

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
          <h1 className="text-2xl font-bold">等级管理</h1>
          <p className="text-gray-500">配置用户等级体系。</p>
        </div>
        <Button onClick={() => router.push('/dashboard/levels/new')}>
          <Plus className="mr-2 h-4 w-4" />
          新建等级
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{levels.length}</div>
            <div className="text-sm text-gray-500">等级总数</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{levels.filter((level) => level.order >= 10).length}</div>
            <div className="text-sm text-gray-500">高阶等级</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{levels[levels.length - 1]?.minScore || 0}+</div>
            <div className="text-sm text-gray-500">最高等级积分</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{levels.filter((level) => level.isActive).length}</div>
            <div className="text-sm text-gray-500">启用中</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>等级列表</CardTitle>
        </CardHeader>
        <CardContent>
          {levels.length === 0 ? (
            <EmptyState
              type="data"
              description="暂无等级配置"
              action={{ label: '创建第一个等级', onClick: () => router.push('/dashboard/levels/new') }}
            />
          ) : (
            <div className="space-y-3">
              {sortedLevels.map((level) => (
                <div
                  key={level.id}
                  className={`rounded-lg border-2 p-4 transition-all hover:shadow-md ${level.isActive ? 'border-gray-200' : 'border-gray-100 opacity-60'}`}
                  style={{ borderLeftWidth: '6px', borderLeftColor: level.color }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl shadow-lg ${getRarityColor(level.order)}`}>
                        {level.badge}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold">{level.name}</span>
                          <Badge variant={level.order >= 10 ? 'destructive' : level.order >= 7 ? 'default' : 'secondary'}>
                            Lv.{level.order}
                          </Badge>
                          {!level.isActive ? <Badge variant="outline" className="text-gray-400">已禁用</Badge> : null}
                          {getLevelIcon(level.order)}
                        </div>
                        <div className="text-sm font-medium text-gray-600">{level.title}</div>
                        <div className="mt-1 text-xs text-gray-500">{level.description}</div>
                        <div className="mt-2 flex items-center gap-4 text-xs">
                          <span className="text-gray-500">
                            积分: {level.minScore.toLocaleString()}
                            {level.maxScore ? ` - ${level.maxScore.toLocaleString()}` : '+'}
                          </span>
                          {level.effect ? (
                            <span className="font-medium text-purple-600">{effectLabels[level.effect] || level.effect}</span>
                          ) : null}
                          {level.unlockTitle ? (
                            <span className="text-amber-600">
                              解锁称号: {level.unlockTitle.badge} {level.unlockTitle.name}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" onClick={() => router.push(`/dashboard/levels/${level.id}`)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(level.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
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
