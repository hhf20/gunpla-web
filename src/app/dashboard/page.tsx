'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Activity, BookOpen, Factory, Package, TrendingUp, Users } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

interface Stats {
  models: number
  manufacturers: number
  encyclopedia: number
  contributors: number
  community: number
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    models: 0,
    manufacturers: 0,
    encyclopedia: 0,
    contributors: 0,
    community: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      try {
        const [modelsRes, manufacturersRes, encyclopediaRes, contributorsRes, communityRes] =
          await Promise.all([
            fetch('/api/models?limit=1'),
            fetch('/api/manufacturers?limit=1'),
            fetch('/api/encyclopedia?limit=1'),
            fetch('/api/admin/contributors?limit=1'),
            fetch('/api/community?limit=1'),
          ])

        const [models, manufacturers, encyclopedia, contributors, community] =
          await Promise.all([
            modelsRes.json(),
            manufacturersRes.json(),
            encyclopediaRes.json(),
            contributorsRes.json(),
            communityRes.json(),
          ])

        setStats({
          models: models.pagination?.total || 0,
          manufacturers: manufacturers.pagination?.total || 0,
          encyclopedia: encyclopedia.pagination?.total || 0,
          contributors: contributors.pagination?.total || 0,
          community: community.pagination?.total || 0,
        })
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error)
      } finally {
        setLoading(false)
      }
    }

    void fetchStats()
  }, [])

  const statCards = [
    { title: '模型总数', value: stats.models, icon: Package, color: 'text-blue-500', bgColor: 'bg-blue-50' },
    { title: '厂商数量', value: stats.manufacturers, icon: Factory, color: 'text-green-500', bgColor: 'bg-green-50' },
    { title: '百科文章', value: stats.encyclopedia, icon: BookOpen, color: 'text-purple-500', bgColor: 'bg-purple-50' },
    { title: '贡献者', value: stats.contributors, icon: Users, color: 'text-orange-500', bgColor: 'bg-orange-50' },
    { title: '社区帖子', value: stats.community, icon: Activity, color: 'text-pink-500', bgColor: 'bg-pink-50' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">仪表盘</h1>
        <p className="text-gray-500">查看当前前后台内容概况和常用管理入口。</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">{card.title}</p>
                    <p className="mt-2 text-3xl font-bold">{loading ? '-' : card.value}</p>
                  </div>
                  <div className={`rounded-lg p-3 ${card.bgColor}`}>
                    <Icon className={`h-6 w-6 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>快捷操作</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-gray-500">高频管理功能入口</p>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/admin/models" className="flex items-center gap-2 rounded-lg border p-3 transition-colors hover:bg-gray-50">
                <Package className="h-4 w-4" />
                <span className="text-sm">管理模型</span>
              </Link>
              <Link href="/admin/manufacturers" className="flex items-center gap-2 rounded-lg border p-3 transition-colors hover:bg-gray-50">
                <Factory className="h-4 w-4" />
                <span className="text-sm">管理厂商</span>
              </Link>
              <Link href="/admin/encyclopedia" className="flex items-center gap-2 rounded-lg border p-3 transition-colors hover:bg-gray-50">
                <BookOpen className="h-4 w-4" />
                <span className="text-sm">管理百科</span>
              </Link>
              <Link href="/admin/reviews" className="flex items-center gap-2 rounded-lg border p-3 transition-colors hover:bg-gray-50">
                <TrendingUp className="h-4 w-4" />
                <span className="text-sm">处理审核</span>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>系统状态</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">后台入口</span>
                <span className="text-sm font-medium text-green-600">`/admin` 已启用</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">后台接口</span>
                <span className="text-sm font-medium text-green-600">认证保护中</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">数据库连接</span>
                <span className="text-sm font-medium text-green-600">已连接</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
