'use client'

import { useEffect, useState } from 'react'
import { Star, TrendingUp, Users } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from 'sonner'

interface Contributor {
  id: string
  username: string
  role: string
  score: number
  rank: number
  contributions: number
}

async function requestContributors() {
  const response = await fetch('/api/admin/contributors?limit=50')
  const data = await response.json()
  return data.contributors || []
}

export default function ContributorsManagePage() {
  const [contributors, setContributors] = useState<Contributor[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const items = await requestContributors()
        if (!cancelled) {
          setContributors(items)
        }
      } catch {
        toast.error('获取贡献者列表失败')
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

  const totalContributions = contributors.reduce((sum, item) => sum + item.contributions, 0)
  const avgScore = contributors.length
    ? Math.round(contributors.reduce((sum, item) => sum + item.score, 0) / contributors.length)
    : 0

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
        <h1 className="text-2xl font-bold">贡献者管理</h1>
        <p className="text-gray-500">查看社区活跃贡献者和积分情况。</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">贡献者总数</p>
                <p className="mt-2 text-3xl font-bold">{contributors.length}</p>
              </div>
              <div className="rounded-lg bg-blue-50 p-3">
                <Users className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">总贡献次数</p>
                <p className="mt-2 text-3xl font-bold">{totalContributions}</p>
              </div>
              <div className="rounded-lg bg-green-50 p-3">
                <TrendingUp className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">平均积分</p>
                <p className="mt-2 text-3xl font-bold">{avgScore}</p>
              </div>
              <div className="rounded-lg bg-purple-50 p-3">
                <Star className="h-6 w-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent>
          {contributors.length === 0 ? (
            <EmptyState type="data" description="暂无贡献者数据" />
          ) : (
            <div className="divide-y">
              {[...contributors].sort((a, b) => b.score - a.score).map((contributor, index) => (
                <div key={contributor.id} className="flex items-center justify-between gap-4 py-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-sm font-bold text-gray-600">
                      {index + 1}
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-sm font-bold text-white">
                      {contributor.username.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{contributor.username}</span>
                        <Badge variant="secondary">Lv.{contributor.rank}</Badge>
                      </div>
                      <div className="text-xs text-gray-500">
                        {contributor.role} / {contributor.contributions} 次贡献
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-lg font-bold text-purple-600">{contributor.score.toLocaleString()}</div>
                    <div className="text-xs text-gray-500">积分</div>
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
