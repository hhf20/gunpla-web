'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Save, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const effectOptions = [
  { value: 'none', label: '无特效' },
  { value: 'glow', label: '发光' },
  { value: 'flame', label: '火焰' },
  { value: 'rainbow', label: '彩虹' },
  { value: 'legendary', label: '传奇' },
]

interface LevelDetail {
  id: string
  order: number
  name: string
  title: string
  description: string | null
  badge: string
  color: string
  effect: string | null
  minScore: number
  maxScore: number | null
  isActive: boolean
}

export default function EditLevelPage() {
  const params = useParams()
  const router = useRouter()
  const levelId = params.id as string

  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [level, setLevel] = useState<LevelDetail | null>(null)
  const [formData, setFormData] = useState({
    order: '',
    name: '',
    title: '',
    description: '',
    badge: '',
    color: '#6B7280',
    effect: 'none',
    minScore: '',
    maxScore: '',
    isActive: true,
  })

  useEffect(() => {
    async function fetchLevel() {
      try {
        const response = await fetch(`/api/admin/levels/${levelId}`)
        const data = await response.json()

        if (data.level) {
          setLevel(data.level)
          setFormData({
            order: String(data.level.order),
            name: data.level.name,
            title: data.level.title,
            description: data.level.description ?? '',
            badge: data.level.badge,
            color: data.level.color,
            effect: data.level.effect ?? 'none',
            minScore: String(data.level.minScore),
            maxScore: data.level.maxScore == null ? '' : String(data.level.maxScore),
            isActive: data.level.isActive,
          })
        }
      } catch {
        toast.error('获取等级信息失败')
      } finally {
        setFetchLoading(false)
      }
    }

    void fetchLevel()
  }, [levelId])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`/api/admin/levels/${levelId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          order: Number(formData.order),
          minScore: Number(formData.minScore),
          maxScore: formData.maxScore ? Number(formData.maxScore) : null,
          effect: formData.effect === 'none' ? null : formData.effect,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        toast.error(data.error || '更新失败')
        return
      }

      toast.success('等级更新成功')
      router.push('/dashboard/levels')
    } catch {
      toast.error('更新失败')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!confirm('确定要删除这个等级吗？')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/levels/${levelId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        toast.error(data.error || '删除失败')
        return
      }

      toast.success('等级已删除')
      router.push('/dashboard/levels')
    } catch {
      toast.error('删除失败')
    }
  }

  if (fetchLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900" />
      </div>
    )
  }

  if (!level) {
    return <div className="py-12 text-center text-sm text-gray-500">未找到等级信息</div>
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">编辑等级</h1>
            <p className="text-gray-500">
              {level.badge} {level.name}
            </p>
          </div>
        </div>
        <Button variant="destructive" size="icon" onClick={handleDelete}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>等级信息</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="order">排序</Label>
                <Input
                  id="order"
                  type="number"
                  value={formData.order}
                  onChange={(event) =>
                    setFormData({ ...formData, order: event.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="badge">徽章</Label>
                <Input
                  id="badge"
                  value={formData.badge}
                  onChange={(event) =>
                    setFormData({ ...formData, badge: event.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">等级名称</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(event) =>
                    setFormData({ ...formData, name: event.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">称号</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(event) =>
                    setFormData({ ...formData, title: event.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">描述</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(event) =>
                  setFormData({ ...formData, description: event.target.value })
                }
                rows={3}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="color">颜色</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="color"
                    type="color"
                    value={formData.color}
                    onChange={(event) =>
                      setFormData({ ...formData, color: event.target.value })
                    }
                    className="h-10 w-12 p-1"
                  />
                  <Input
                    value={formData.color}
                    onChange={(event) =>
                      setFormData({ ...formData, color: event.target.value })
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="effect">特效</Label>
                <Select
                  value={formData.effect}
                  onValueChange={(value) =>
                    setFormData({ ...formData, effect: value ?? 'none' })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {effectOptions.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">状态</Label>
                <Select
                  value={formData.isActive ? 'active' : 'inactive'}
                  onValueChange={(value) =>
                    setFormData({ ...formData, isActive: value === 'active' })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">启用</SelectItem>
                    <SelectItem value="inactive">停用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minScore">最低积分</Label>
                <Input
                  id="minScore"
                  type="number"
                  value={formData.minScore}
                  onChange={(event) =>
                    setFormData({ ...formData, minScore: event.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxScore">最高积分</Label>
                <Input
                  id="maxScore"
                  type="number"
                  value={formData.maxScore}
                  onChange={(event) =>
                    setFormData({ ...formData, maxScore: event.target.value })
                  }
                  placeholder="留空表示无上限"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => router.back()}>
                取消
              </Button>
              <Button type="submit" disabled={loading}>
                <Save className="mr-2 h-4 w-4" />
                {loading ? '保存中...' : '保存修改'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
