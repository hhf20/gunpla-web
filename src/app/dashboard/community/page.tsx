'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { CheckCircle, EyeOff, RefreshCw, Trash2, XCircle } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface CommunityPost {
  id: string
  authorName: string
  authorRole?: string | null
  content: string
  modelName?: string | null
  reviewNote?: string | null
  reviewedAt?: string | null
  likes: number
  comments: number
  isHot: boolean
  isOfficial: boolean
  isHidden: boolean
  reviewStatus: string
  createdAt: string
}

async function requestPosts() {
  const response = await fetch('/api/admin/community?limit=50', { cache: 'no-store' })
  const data = await response.json()
  return data.posts || []
}

export default function CommunityManagePage() {
  const searchParams = useSearchParams()
  const focusId = searchParams.get('focus')
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const items = await requestPosts()
        if (!cancelled) {
          setPosts(items)
        }
      } catch {
        toast.error('获取社区帖子失败')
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

  async function refreshPosts() {
    setRefreshing(true)
    try {
      setPosts(await requestPosts())
    } catch {
      toast.error('刷新社区帖子失败')
    } finally {
      setRefreshing(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('确定要删除这条帖子吗？')) return

    try {
      const response = await fetch(`/api/admin/community/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        toast.error('删除失败')
        return
      }

      toast.success('帖子已删除')
      void refreshPosts()
    } catch {
      toast.error('删除失败')
    }
  }

  async function handleToggleHot(id: string, isHot: boolean) {
    try {
      const response = await fetch(`/api/admin/community/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isHot: !isHot }),
      })

      if (!response.ok) {
        toast.error('更新失败')
        return
      }

      toast.success(isHot ? '已取消热门标记' : '已设为热门帖子')
      void refreshPosts()
    } catch {
      toast.error('更新失败')
    }
  }

  async function handleReview(id: string, reviewStatus: 'approved' | 'rejected') {
    setActiveId(id)
    try {
      const response = await fetch(`/api/admin/community/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewStatus,
          reviewNote: notes[id]?.trim() || undefined,
          isHidden: reviewStatus === 'rejected',
        }),
      })

      if (!response.ok) {
        toast.error('更新审核状态失败')
        return
      }

      toast.success(reviewStatus === 'approved' ? '帖子已通过审核' : '帖子已驳回并隐藏')
      setNotes((current) => ({ ...current, [id]: '' }))
      void refreshPosts()
    } catch {
      toast.error('更新审核状态失败')
    } finally {
      setActiveId(null)
    }
  }

  const filteredPosts = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return posts

    return posts.filter((post) =>
      [post.authorName, post.authorRole || '', post.content].some((value) =>
        value.toLowerCase().includes(keyword)
      )
    )
  }, [posts, search])

  useEffect(() => {
    if (loading || !focusId) {
      return
    }

    const element = document.getElementById(`post-${focusId}`)
    if (!element) {
      return
    }

    window.requestAnimationFrame(() => {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }, [filteredPosts, focusId, loading])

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
          <h1 className="text-2xl font-bold">社区管理</h1>
          <p className="text-gray-500">查看社区帖子状态，处理审核、热门展示与内容清理。</p>
        </div>
        <Button variant="outline" onClick={() => void refreshPosts()} disabled={refreshing}>
          {refreshing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          刷新列表
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="space-y-3">
            <CardTitle>帖子列表</CardTitle>
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="搜索作者、身份或帖子内容"
              className="max-w-sm"
            />
          </div>
        </CardHeader>
        <CardContent>
          {filteredPosts.length === 0 ? (
            <EmptyState
              type={search ? 'search' : 'data'}
              description={search ? '没有找到匹配的社区帖子' : '暂无社区帖子'}
            />
          ) : (
            <div className="divide-y">
              {filteredPosts.map((post) => (
                <div
                  key={post.id}
                  id={`post-${post.id}`}
                  className={`scroll-mt-24 px-2 py-4 transition-colors ${
                    post.id === focusId ? 'rounded-xl bg-amber-50/80' : ''
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="font-medium">{post.authorName}</span>
                        {post.authorRole ? (
                          <span className="text-xs text-gray-500">{post.authorRole}</span>
                        ) : null}
                        {post.isHot ? <Badge variant="destructive">热门</Badge> : null}
                        {post.isOfficial ? <Badge>官方</Badge> : null}
                        {post.reviewStatus === 'pending' ? (
                          <Badge variant="secondary">待审核</Badge>
                        ) : post.reviewStatus === 'approved' ? (
                          <Badge variant="accent">已通过</Badge>
                        ) : (
                          <Badge variant="destructive">已驳回</Badge>
                        )}
                        {post.isHidden ? (
                          <Badge variant="outline">
                            <EyeOff className="mr-1 h-3 w-3" />
                            已隐藏
                          </Badge>
                        ) : null}
                      </div>
                      <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                        {post.content}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                        <span>点赞 {post.likes}</span>
                        <span>回复 {post.comments}</span>
                        {post.modelName ? <span>关联模型：{post.modelName}</span> : null}
                        <span>{new Date(post.createdAt).toLocaleString('zh-CN')}</span>
                      </div>
                      {post.reviewNote ? (
                        <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
                          审核备注：{post.reviewNote}
                        </div>
                      ) : null}
                      <div className="mt-3">
                        <Link
                          href="/community"
                          className="text-xs font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline"
                        >
                          查看前台社区
                        </Link>
                      </div>
                    </div>

                    <div className="w-full space-y-3 lg:w-[280px]">
                      <div className="space-y-1">
                        <Label className="text-xs text-gray-500">审核备注</Label>
                        <Input
                          value={notes[post.id] || ''}
                          onChange={(event) =>
                            setNotes((current) => ({
                              ...current,
                              [post.id]: event.target.value,
                            }))
                          }
                          placeholder="可选：填写通过说明或驳回原因"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          onClick={() => void handleReview(post.id, 'approved')}
                          disabled={activeId === post.id}
                        >
                          {activeId === post.id ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle className="h-4 w-4" />
                          )}
                          通过
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void handleReview(post.id, 'rejected')}
                          disabled={activeId === post.id}
                        >
                          {activeId === post.id ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                          驳回
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleHot(post.id, post.isHot)}
                          title={post.isHot ? '取消热门' : '设为热门'}
                        >
                          {post.isHot ? (
                            <XCircle className="h-4 w-4 text-orange-500" />
                          ) : (
                            <CheckCircle className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(post.id)}
                          title="删除帖子"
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
