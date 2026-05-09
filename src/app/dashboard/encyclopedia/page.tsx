'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle2, Edit, Plus, RefreshCw, Search, Trash2, XCircle } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface EncyclopediaArticle {
  id: string
  title: string
  slug: string
  views: number
  rating: number
  isHot: boolean
  author?: string | null
  type?: string | null
  coverImage?: string | null
  reviewNote?: string | null
  reviewStatus?: string
  category: {
    title: string
  }
  createdAt: string
}

async function requestArticles() {
  const response = await fetch('/api/admin/encyclopedia?limit=50', { cache: 'no-store' })
  const data = await response.json()
  return data.articles || []
}

export default function EncyclopediaManagePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const focusId = searchParams.get('focus')
  const [articles, setArticles] = useState<EncyclopediaArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const items = await requestArticles()
        if (!cancelled) {
          setArticles(items)
        }
      } catch {
        toast.error('获取百科文章失败')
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

  async function refreshArticles() {
    setRefreshing(true)
    try {
      setArticles(await requestArticles())
    } catch {
      toast.error('刷新百科文章失败')
    } finally {
      setRefreshing(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('确定要删除这篇文章吗？')) return

    try {
      const response = await fetch(`/api/admin/encyclopedia/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        toast.error('删除失败')
        return
      }

      toast.success('文章已删除')
      void refreshArticles()
    } catch {
      toast.error('删除失败')
    }
  }

  const filteredArticles = useMemo(
    () => articles.filter((article) => article.title.toLowerCase().includes(search.toLowerCase())),
    [articles, search]
  )

  async function handleReview(id: string, reviewStatus: 'approved' | 'rejected') {
    setActiveId(id)
    try {
      const detailResponse = await fetch(`/api/admin/encyclopedia/${id}`, {
        cache: 'no-store',
      })
      const detailData = await detailResponse.json()

      if (!detailResponse.ok || !detailData.article) {
        toast.error('读取文章详情失败')
        return
      }

      const article = detailData.article
      const response = await fetch(`/api/admin/encyclopedia/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...article,
          categoryId: article.categoryId || article.category?.id,
          reviewStatus,
          reviewNote: notes[id]?.trim() || undefined,
        }),
      })

      if (!response.ok) {
        toast.error('更新审核状态失败')
        return
      }

      toast.success(reviewStatus === 'approved' ? '投稿已通过审核' : '投稿已驳回')
      setNotes((current) => ({ ...current, [id]: '' }))
      void refreshArticles()
    } catch {
      toast.error('更新审核状态失败')
    } finally {
      setActiveId(null)
    }
  }

  useEffect(() => {
    if (loading || !focusId) {
      return
    }

    const element = document.getElementById(`article-${focusId}`)
    if (!element) {
      return
    }

    window.requestAnimationFrame(() => {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }, [filteredArticles, focusId, loading])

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
          <h1 className="text-2xl font-bold">百科管理</h1>
          <p className="text-gray-500">管理投稿审核、百科文章内容和前台展示状态。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void refreshArticles()} disabled={refreshing}>
            {refreshing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            刷新列表
          </Button>
          <Button onClick={() => router.push('/dashboard/encyclopedia/new')}>
            <Plus className="mr-2 h-4 w-4" />
            新建文章
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="搜索文章标题..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredArticles.length === 0 ? (
            <EmptyState
              type="search"
              description={search ? '没有找到匹配的文章' : '暂无百科文章'}
              action={{
                label: '新建文章',
                onClick: () => router.push('/dashboard/encyclopedia/new'),
              }}
            />
          ) : (
            <div className="divide-y">
              {filteredArticles.map((article) => (
                <div
                  key={article.id}
                  id={`article-${article.id}`}
                  className={`scroll-mt-24 px-2 py-4 transition-colors ${
                    article.id === focusId ? 'rounded-xl bg-amber-50/80' : ''
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="font-medium">{article.title}</span>
                        {article.isHot ? (
                          <Badge variant="destructive" className="text-xs">
                            热门
                          </Badge>
                        ) : null}
                        {article.reviewStatus === 'pending' ? (
                          <Badge variant="secondary" className="text-xs">
                            待审核
                          </Badge>
                        ) : article.reviewStatus === 'approved' ? (
                          <Badge variant="accent" className="text-xs">
                            已通过
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="text-xs">
                            已驳回
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                        <span>分类：{article.category?.title || '未分类'}</span>
                        <span>类型：{article.type || '未分类'}</span>
                        <span>作者：{article.author || '匿名用户'}</span>
                        <span>浏览：{article.views}</span>
                        <span>评分：{article.rating}</span>
                        <span>{new Date(article.createdAt).toLocaleString('zh-CN')}</span>
                      </div>
                      {article.reviewNote ? (
                        <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
                          审核备注：{article.reviewNote}
                        </div>
                      ) : null}
                    </div>
                    <div className="w-full space-y-3 lg:w-[300px]">
                      <div className="space-y-1">
                        <Label className="text-xs text-gray-500">审核备注</Label>
                        <Input
                          value={notes[article.id] || ''}
                          onChange={(event) =>
                            setNotes((current) => ({
                              ...current,
                              [article.id]: event.target.value,
                            }))
                          }
                          placeholder="可选：填写通过说明或驳回原因"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          onClick={() => void handleReview(article.id, 'approved')}
                          disabled={activeId === article.id}
                        >
                          {activeId === article.id ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                          通过
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void handleReview(article.id, 'rejected')}
                          disabled={activeId === article.id}
                        >
                          {activeId === article.id ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                          驳回
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => router.push(`/dashboard/encyclopedia/${article.id}`)}
                          title="编辑文章"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(article.id)}
                          title="删除文章"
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
