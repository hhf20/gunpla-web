'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { CheckCircle, RefreshCw, Search, Star, Trash2, XCircle } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface WorkItem {
  id: string
  title: string
  category: string
  authorName: string
  modelName?: string | null
  imageUrls: string[]
  coverImageUrl?: string | null
  reviewStatus: string
  reviewNote?: string | null
  isFeatured: boolean
  createdAt: string
}

async function requestWorks() {
  const response = await fetch('/api/admin/works?limit=100', { cache: 'no-store' })
  const data = await response.json()
  return data.works || []
}

function reviewBadgeVariant(status: string) {
  if (status === 'approved') return 'accent' as const
  if (status === 'rejected') return 'destructive' as const
  return 'secondary' as const
}

function reviewText(status: string) {
  if (status === 'approved') return '已通过'
  if (status === 'rejected') return '已拒绝'
  return '待审核'
}

export default function WorksManagePage() {
  const searchParams = useSearchParams()
  const focusId = searchParams.get('focus')
  const [works, setWorks] = useState<WorkItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const items = await requestWorks()
        if (!cancelled) {
          setWorks(items)
        }
      } catch {
        toast.error('获取作品列表失败')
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

  async function refreshWorks() {
    setRefreshing(true)
    try {
      setWorks(await requestWorks())
    } catch {
      toast.error('刷新作品列表失败')
    } finally {
      setRefreshing(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('确定要删除这条作品记录吗？')) return

    try {
      const response = await fetch(`/api/admin/works/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        toast.error('删除失败')
        return
      }

      toast.success('作品已删除')
      void refreshWorks()
    } catch {
      toast.error('删除失败')
    }
  }

  async function handleReview(id: string, reviewStatus: 'approved' | 'rejected') {
    setActiveId(id)
    try {
      const response = await fetch(`/api/admin/works/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewStatus,
          reviewNote: notes[id]?.trim() || undefined,
        }),
      })

      if (!response.ok) {
        toast.error('更新审核状态失败')
        return
      }

      toast.success(reviewStatus === 'approved' ? '作品已通过审核' : '作品已驳回')
      setNotes((current) => ({ ...current, [id]: '' }))
      void refreshWorks()
    } catch {
      toast.error('更新审核状态失败')
    } finally {
      setActiveId(null)
    }
  }

  async function handleToggleFeatured(id: string, isFeatured: boolean) {
    try {
      const response = await fetch(`/api/admin/works/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !isFeatured }),
      })

      if (!response.ok) {
        toast.error('更新推荐状态失败')
        return
      }

      toast.success(isFeatured ? '已取消推荐' : '已设为推荐作品')
      void refreshWorks()
    } catch {
      toast.error('更新推荐状态失败')
    }
  }

  const filteredWorks = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return works

    return works.filter((work) =>
      [work.title, work.authorName, work.category, work.modelName || ''].some((value) =>
        value.toLowerCase().includes(keyword)
      )
    )
  }, [search, works])

  useEffect(() => {
    if (loading || !focusId) {
      return
    }

    const element = document.getElementById(`work-${focusId}`)
    if (!element) {
      return
    }

    window.requestAnimationFrame(() => {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }, [focusId, loading, filteredWorks])

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">作品管理</h1>
          <p className="text-gray-500">管理作品审核状态、审核备注、首页推荐和历史内容清理。</p>
        </div>
        <Button variant="outline" onClick={() => void refreshWorks()} disabled={refreshing}>
          {refreshing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          刷新列表
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="搜索作品标题、作者、模型..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredWorks.length === 0 ? (
            <EmptyState
              type="search"
              description={search ? '没有找到匹配的作品' : '暂无作品记录'}
            />
          ) : (
            <div className="divide-y">
              {filteredWorks.map((work) => (
                <div
                  key={work.id}
                  id={`work-${work.id}`}
                  className={`scroll-mt-24 px-2 py-4 transition-colors ${
                    work.id === focusId ? 'rounded-xl bg-amber-50/80' : ''
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
                    <div className="flex min-w-0 flex-1 gap-4">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                        {work.coverImageUrl ? (
                          <Image
                            src={work.coverImageUrl}
                            alt={work.title}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs text-gray-400">
                            无封面
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-3">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span className="font-medium">{work.title}</span>
                          <Badge variant={reviewBadgeVariant(work.reviewStatus)} size="sm">
                            {reviewText(work.reviewStatus)}
                          </Badge>
                          {work.isFeatured ? (
                            <Badge variant="gold" size="sm">
                              推荐
                            </Badge>
                          ) : null}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                          <span>作者：{work.authorName}</span>
                          <span>分类：{work.category}</span>
                          <span>模型：{work.modelName || '未关联'}</span>
                          <span>{new Date(work.createdAt).toLocaleString('zh-CN')}</span>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                          <Link
                            href={`/works/${work.id}`}
                            className="font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline"
                          >
                            查看前台详情
                          </Link>
                        </div>
                        {work.reviewNote ? (
                          <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
                            审核备注：{work.reviewNote}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    <div className="w-full space-y-3 lg:w-[280px]">
                      <div className="space-y-1">
                        <Label className="text-xs text-gray-500">审核备注</Label>
                        <Input
                          value={notes[work.id] || ''}
                          onChange={(event) =>
                            setNotes((current) => ({
                              ...current,
                              [work.id]: event.target.value,
                            }))
                          }
                          placeholder="可选：填写通过说明或驳回原因"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          onClick={() => void handleReview(work.id, 'approved')}
                          disabled={activeId === work.id}
                        >
                          {activeId === work.id ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle className="h-4 w-4" />
                          )}
                          通过
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void handleReview(work.id, 'rejected')}
                          disabled={activeId === work.id}
                        >
                          {activeId === work.id ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                          驳回
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleFeatured(work.id, work.isFeatured)}
                          title={work.isFeatured ? '取消推荐' : '设为推荐'}
                        >
                          <Star
                            className={`h-4 w-4 ${
                              work.isFeatured ? 'text-amber-500' : 'text-gray-400'
                            }`}
                          />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(work.id)}
                          title="删除作品"
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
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
