'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Save } from 'lucide-react'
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

export default function NewLevelPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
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
    unlockTitleId: '',
  })

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/admin/levels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          order: Number(formData.order),
          minScore: Number(formData.minScore),
          maxScore: formData.maxScore ? Number(formData.maxScore) : null,
          effect: formData.effect === 'none' ? null : formData.effect,
          unlockTitleId: formData.unlockTitleId || null,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        toast.error(data.error || '创建失败')
        return
      }

      toast.success('等级创建成功')
      router.push('/dashboard/levels')
    } catch {
      toast.error('创建失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">新建等级</h1>
          <p className="text-gray-500">创建新的用户等级规则。</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>等级信息</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="order">等级顺序 *</Label>
                <Input
                  id="order"
                  type="number"
                  value={formData.order}
                  onChange={(event) =>
                    setFormData({ ...formData, order: event.target.value })
                  }
                  placeholder="1-12"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="badge">徽章 *</Label>
                <Input
                  id="badge"
                  value={formData.badge}
                  onChange={(event) =>
                    setFormData({ ...formData, badge: event.target.value })
                  }
                  placeholder="例如：LV1"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">等级名称 *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(event) =>
                    setFormData({ ...formData, name: event.target.value })
                  }
                  placeholder="例如：新手玩家"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">称号 *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(event) =>
                    setFormData({ ...formData, title: event.target.value })
                  }
                  placeholder="例如：初级玩家"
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
                placeholder="补充这个等级的定位和说明。"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="color">主题色</Label>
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
                    placeholder="#6B7280"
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
                    <SelectValue placeholder="选择特效" />
                  </SelectTrigger>
                  <SelectContent>
                    {effectOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="unlockTitleId">解锁称号 ID</Label>
                <Input
                  id="unlockTitleId"
                  value={formData.unlockTitleId}
                  onChange={(event) =>
                    setFormData({ ...formData, unlockTitleId: event.target.value })
                  }
                  placeholder="可选"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minScore">最低积分 *</Label>
                <Input
                  id="minScore"
                  type="number"
                  value={formData.minScore}
                  onChange={(event) =>
                    setFormData({ ...formData, minScore: event.target.value })
                  }
                  placeholder="0"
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
                {loading ? '保存中...' : '创建等级'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
