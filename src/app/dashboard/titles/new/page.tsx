'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Save } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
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
import { toast } from 'sonner'

const rarityOptions = [
  { value: 'common', label: '普通 (Common)' },
  { value: 'rare', label: '稀有 (Rare)' },
  { value: 'epic', label: '史诗 (Epic)' },
  { value: 'legendary', label: '传说 (Legendary)' },
]

export default function NewTitlePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    badge: '',
    color: '#9CA3AF',
    rarity: 'common',
    condition: '',
    autoUnlock: false,
    unlockScore: '',
  })

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/admin/titles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          autoUnlock: formData.autoUnlock,
          unlockScore: formData.unlockScore ? parseInt(formData.unlockScore, 10) : null,
        }),
      })

      if (response.ok) {
        toast.success('称号创建成功')
        router.push('/dashboard/titles')
      } else {
        const data = await response.json()
        toast.error(data.error || '创建失败')
      }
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
          <h1 className="text-2xl font-bold">新建称号</h1>
          <p className="text-gray-500">创建新的用户称号。</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>称号信息</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="badge">徽章 Emoji *</Label>
                <Input id="badge" value={formData.badge} onChange={(event) => setFormData({ ...formData, badge: event.target.value })} placeholder="🏆" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">称号名称 *</Label>
                <Input id="name" value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} placeholder="素组新手" required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">描述</Label>
              <Textarea id="description" value={formData.description} onChange={(event) => setFormData({ ...formData, description: event.target.value })} placeholder="完成第一个素组作品" rows={2} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rarity">稀有度 *</Label>
                <Select value={formData.rarity} onValueChange={(value) => setFormData({ ...formData, rarity: value ?? 'common' })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {rarityOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">颜色</Label>
                <div className="flex items-center gap-2">
                  <Input id="color" type="color" value={formData.color} onChange={(event) => setFormData({ ...formData, color: event.target.value })} className="h-10 w-12 p-1" />
                  <Input value={formData.color} onChange={(event) => setFormData({ ...formData, color: event.target.value })} />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="condition">获取条件</Label>
              <Input id="condition" value={formData.condition} onChange={(event) => setFormData({ ...formData, condition: event.target.value })} placeholder="完成第一个素组作品" />
            </div>

            <div className="flex items-center gap-4">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={formData.autoUnlock} onChange={(event) => setFormData({ ...formData, autoUnlock: event.target.checked })} className="rounded" />
                <span className="text-sm">自动解锁</span>
              </label>

              {formData.autoUnlock ? (
                <div className="flex-1">
                  <Input type="number" value={formData.unlockScore} onChange={(event) => setFormData({ ...formData, unlockScore: event.target.value })} placeholder="达到多少分解锁" />
                </div>
              ) : null}
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => router.back()}>
                取消
              </Button>
              <Button type="submit" disabled={loading}>
                <Save className="mr-2 h-4 w-4" />
                {loading ? '保存中...' : '创建称号'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
