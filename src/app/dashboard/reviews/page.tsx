'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { CheckCircle2, Loader2, RefreshCw, XCircle } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface ReviewModel {
  id: string
  name: string
  brand: string
  archiveNumber: string
  reviewStatus?: string
  reviewNote?: string | null
  reviewedAt?: string | null
}

interface ReviewPost {
  id: string
  authorName: string
  content: string
  reviewStatus?: string
  reviewNote?: string | null
  reviewedAt?: string | null
}

interface ReviewArticle {
  id: string
  title: string
  slug: string
  type?: string | null
  author?: string | null
  coverImage?: string | null
  reviewStatus?: string
  reviewNote?: string | null
  reviewedAt?: string | null
}

interface ReviewWork {
  id: string
  title: string
  category: string
  authorName: string
  modelName?: string | null
  imageUrls: string[]
  reviewStatus?: string
  reviewNote?: string | null
  reviewedAt?: string | null
}

async function loadReviewData(mode: 'pending' | 'processed') {
  const params =
    mode === 'pending'
      ? 'limit=50&reviewStatus=pending'
      : 'limit=20&sortBy=reviewedAt'

  const [modelsRes, postsRes, articlesRes, worksRes] = await Promise.all([
    fetch(`/api/admin/models?${params}`, { cache: 'no-store' }),
    fetch(`/api/admin/community?${params}`, { cache: 'no-store' }),
    fetch(`/api/admin/encyclopedia?${params}`, { cache: 'no-store' }),
    fetch(`/api/admin/works?${params}`, { cache: 'no-store' }),
  ])

  const [modelsData, postsData, articlesData, worksData] = await Promise.all([
    modelsRes.json(),
    postsRes.json(),
    articlesRes.json(),
    worksRes.json(),
  ])

  return {
    models:
      mode === 'pending'
        ? ((modelsData.models || []) as ReviewModel[])
        : ((modelsData.models || []).filter((item: ReviewModel) => item.reviewStatus && item.reviewStatus !== 'pending') as ReviewModel[]),
    posts:
      mode === 'pending'
        ? ((postsData.posts || []) as ReviewPost[])
        : ((postsData.posts || []).filter((item: ReviewPost) => item.reviewStatus && item.reviewStatus !== 'pending') as ReviewPost[]),
    articles:
      mode === 'pending'
        ? ((articlesData.articles || []) as ReviewArticle[])
        : ((articlesData.articles || []).filter((item: ReviewArticle) => item.reviewStatus && item.reviewStatus !== 'pending') as ReviewArticle[]),
    works:
      mode === 'pending'
        ? ((worksData.works || []) as ReviewWork[])
        : ((worksData.works || []).filter((item: ReviewWork) => item.reviewStatus && item.reviewStatus !== 'pending') as ReviewWork[]),
  }
}

function EmptyState({ text }: { text: string }) {
  return <p className="text-sm text-gray-500">{text}</p>
}

function statusText(status?: string) {
  if (status === 'approved') return '已通过'
  if (status === 'rejected') return '已驳回'
  return '待审核'
}

function statusClass(status?: string) {
  if (status === 'approved') return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  if (status === 'rejected') return 'border-rose-200 bg-rose-50 text-rose-700'
  return 'border-amber-200 bg-amber-50 text-amber-700'
}

function ProcessedBadge({ status }: { status?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${statusClass(status)}`}>
      {status === 'approved' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
      {statusText(status)}
    </span>
  )
}

function QueueStatCard({
  label,
  value,
  helper,
  href,
}: {
  label: string
  value: number
  helper: string
  href: string
}) {
  const content = (
    <div className="rounded-lg border bg-white p-4 transition-colors hover:border-gray-300">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-gray-900">{value}</div>
      <div className="mt-1 text-xs text-gray-500">{helper}</div>
    </div>
  )

  return <Link href={href}>{content}</Link>
}

function ReviewActions({
  onApprove,
  onReject,
  note,
  setNote,
  loading,
  links,
}: {
  onApprove: () => void
  onReject: () => void
  note: string
  setNote: (value: string) => void
  loading: boolean
  links?: Array<{ href: string; label: string }>
}) {
  return (
    <div className="flex w-full flex-col gap-2 sm:w-[260px]">
      <div className="space-y-1">
        <Label className="text-xs text-gray-500">审核备注</Label>
        <Input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="可选：填写驳回原因或说明"
        />
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={onApprove} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : '通过'}
        </Button>
        <Button size="sm" variant="outline" onClick={onReject} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : '拒绝'}
        </Button>
      </div>
      {links?.length ? (
        <div className="flex flex-wrap gap-3 text-xs">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-medium text-gray-500 underline-offset-4 hover:text-gray-900 hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export default function ReviewsPage() {
  const [models, setModels] = useState<ReviewModel[]>([])
  const [posts, setPosts] = useState<ReviewPost[]>([])
  const [articles, setArticles] = useState<ReviewArticle[]>([])
  const [works, setWorks] = useState<ReviewWork[]>([])
  const [processedModels, setProcessedModels] = useState<ReviewModel[]>([])
  const [processedPosts, setProcessedPosts] = useState<ReviewPost[]>([])
  const [processedArticles, setProcessedArticles] = useState<ReviewArticle[]>([])
  const [processedWorks, setProcessedWorks] = useState<ReviewWork[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [activeReviewId, setActiveReviewId] = useState<string | null>(null)
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({})
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'models' | 'works' | 'posts' | 'articles'>('all')

  const totalPending = useMemo(
    () => models.length + posts.length + articles.length + works.length,
    [articles.length, models.length, posts.length, works.length]
  )

  const queueStats = useMemo(
    () => [
      { label: '模型档案', value: models.length, helper: '待补录 / 待审核', href: '/admin/models' },
      { label: '作品内容', value: works.length, helper: '待公开展示', href: '/admin/works' },
      { label: '社区帖子', value: posts.length, helper: '待审核发帖', href: '/admin/community' },
      { label: '百科投稿', value: articles.length, helper: '待入库文章', href: '/admin/encyclopedia' },
    ],
    [articles.length, models.length, posts.length, works.length]
  )

  const normalizedQuery = query.trim().toLowerCase()

  const filteredModels = useMemo(
    () =>
      models.filter((model) => {
        if (!normalizedQuery) return true
        return [model.name, model.brand, model.archiveNumber].some((value) =>
          value?.toLowerCase().includes(normalizedQuery)
        )
      }),
    [models, normalizedQuery]
  )

  const filteredWorks = useMemo(
    () =>
      works.filter((work) => {
        if (!normalizedQuery) return true
        return [work.title, work.authorName, work.category, work.modelName].some((value) =>
          value?.toLowerCase().includes(normalizedQuery)
        )
      }),
    [works, normalizedQuery]
  )

  const filteredPosts = useMemo(
    () =>
      posts.filter((post) => {
        if (!normalizedQuery) return true
        return [post.authorName, post.content].some((value) =>
          value?.toLowerCase().includes(normalizedQuery)
        )
      }),
    [posts, normalizedQuery]
  )

  const filteredArticles = useMemo(
    () =>
      articles.filter((article) => {
        if (!normalizedQuery) return true
        return [article.title, article.slug, article.author, article.type].some((value) =>
          value?.toLowerCase().includes(normalizedQuery)
        )
      }),
    [articles, normalizedQuery]
  )

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const [pendingData, processedData] = await Promise.all([
          loadReviewData('pending'),
          loadReviewData('processed'),
        ])
        if (!cancelled) {
          setModels(pendingData.models)
          setPosts(pendingData.posts)
          setArticles(pendingData.articles)
          setWorks(pendingData.works)
          setProcessedModels(processedData.models)
          setProcessedPosts(processedData.posts)
          setProcessedArticles(processedData.articles)
          setProcessedWorks(processedData.works)
        }
      } catch {
        toast.error('获取审核列表失败')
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

  function updateReviewNote(key: string, value: string) {
    setReviewNotes((current) => ({
      ...current,
      [key]: value,
    }))
  }

  async function refreshData() {
    setRefreshing(true)
    try {
      const [pendingData, processedData] = await Promise.all([
        loadReviewData('pending'),
        loadReviewData('processed'),
      ])
      setModels(pendingData.models)
      setPosts(pendingData.posts)
      setArticles(pendingData.articles)
      setWorks(pendingData.works)
      setProcessedModels(processedData.models)
      setProcessedPosts(processedData.posts)
      setProcessedArticles(processedData.articles)
      setProcessedWorks(processedData.works)
    } catch {
      toast.error('刷新审核列表失败')
    } finally {
      setRefreshing(false)
    }
  }

  async function approveModel(id: string, reviewStatus: 'approved' | 'rejected') {
    setActiveReviewId(`model-${id}`)
    const response = await fetch(`/api/admin/models/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviewStatus,
        reviewNote: reviewNotes[`model-${id}`]?.trim() || undefined,
      }),
    })

    if (!response.ok) {
      toast.error('处理模型审核失败')
      setActiveReviewId(null)
      return
    }

    toast.success('模型审核状态已更新')
    updateReviewNote(`model-${id}`, '')
    setActiveReviewId(null)
    void refreshData()
  }

  async function approvePost(id: string, reviewStatus: 'approved' | 'rejected') {
    setActiveReviewId(`post-${id}`)
    const response = await fetch(`/api/admin/community/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviewStatus,
        reviewNote: reviewNotes[`post-${id}`]?.trim() || undefined,
        isHidden: reviewStatus === 'rejected',
      }),
    })

    if (!response.ok) {
      toast.error('处理社区审核失败')
      setActiveReviewId(null)
      return
    }

    toast.success('社区内容状态已更新')
    updateReviewNote(`post-${id}`, '')
    setActiveReviewId(null)
    void refreshData()
  }

  async function approveArticle(id: string, reviewStatus: 'approved' | 'rejected') {
    setActiveReviewId(`article-${id}`)
    const current = await fetch(`/api/admin/encyclopedia/${id}`, {
      cache: 'no-store',
    }).then((response) => response.json())

    const article = current.article

    const response = await fetch(`/api/admin/encyclopedia/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...article,
        reviewStatus,
        reviewNote: reviewNotes[`article-${id}`]?.trim() || undefined,
      }),
    })

    if (!response.ok) {
      toast.error('处理百科审核失败')
      setActiveReviewId(null)
      return
    }

    toast.success('百科文章状态已更新')
    updateReviewNote(`article-${id}`, '')
    setActiveReviewId(null)
    void refreshData()
  }

  async function approveWork(id: string, reviewStatus: 'approved' | 'rejected') {
    setActiveReviewId(`work-${id}`)
    const response = await fetch(`/api/admin/works/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviewStatus,
        reviewNote: reviewNotes[`work-${id}`]?.trim() || undefined,
      }),
    })

    if (!response.ok) {
      toast.error('处理作品审核失败')
      setActiveReviewId(null)
      return
    }

    toast.success('作品审核状态已更新')
    updateReviewNote(`work-${id}`, '')
    setActiveReviewId(null)
    void refreshData()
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">审核中心</h1>
          <p className="mt-1 text-sm text-gray-500">
            统一处理模型、作品、社区内容和百科投稿的审核流转。
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => void refreshData()} disabled={refreshing}>
            {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            刷新列表
          </Button>
          <div className="rounded-lg border bg-white px-4 py-3 text-sm text-gray-600">
            当前待处理 <span className="font-semibold text-gray-900">{totalPending}</span> 项
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>快速检索</CardTitle>
          <CardDescription>按标题、作者、档案编号或内容摘要筛选当前待审核内容。</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="review-query">关键词</Label>
            <Input
              id="review-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索模型、作品、作者、社区内容、百科标题"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {queueStats.map((item) => (
          <QueueStatCard
            key={item.label}
            label={item.label}
            value={item.value}
            helper={item.helper}
            href={item.href}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: '全部待审' },
          { key: 'models', label: `模型 ${models.length}` },
          { key: 'works', label: `作品 ${works.length}` },
          { key: 'posts', label: `社区 ${posts.length}` },
          { key: 'articles', label: `百科 ${articles.length}` },
        ].map((item) => (
          <Button
            key={item.key}
            type="button"
            size="sm"
            variant={activeTab === item.key ? 'default' : 'outline'}
            onClick={() => setActiveTab(item.key as typeof activeTab)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {activeTab === 'all' || activeTab === 'models' ? (
        <Card>
        <CardHeader>
          <CardTitle>待审模型</CardTitle>
          <CardDescription>新建或补录后的模型档案会先进入这里。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredModels.length === 0 ? (
            <EmptyState text="当前没有待审模型" />
          ) : (
            filteredModels.map((model) => (
              <div
                key={model.id}
                className="flex flex-col gap-4 rounded-lg border p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div>
                  <div className="font-medium">{model.name}</div>
                  <div className="text-sm text-gray-500">
                    {model.brand} / {model.archiveNumber}
                  </div>
                </div>
                <ReviewActions
                  note={reviewNotes[`model-${model.id}`] || ''}
                  setNote={(value) => updateReviewNote(`model-${model.id}`, value)}
                  loading={activeReviewId === `model-${model.id}`}
                  onApprove={() => void approveModel(model.id, 'approved')}
                  onReject={() => void approveModel(model.id, 'rejected')}
                  links={[
                    { href: `/admin/models?focus=${model.id}`, label: '查看管理页' },
                    { href: `/archive/${model.id}`, label: '查看前台详情' },
                  ]}
                />
              </div>
            ))
          )}
        </CardContent>
        </Card>
      ) : null}

      {activeTab === 'all' || activeTab === 'works' ? (
        <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle>待审作品</CardTitle>
              <CardDescription>前台作品上传后会进入待审队列，审核通过后展示到作品库。</CardDescription>
            </div>
            <Link href="/admin/works" className="text-sm font-medium text-gray-600 hover:text-gray-900">
              查看管理页
            </Link>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredWorks.length === 0 ? (
            <EmptyState text="当前没有待审作品" />
          ) : (
            filteredWorks.map((work) => (
              <div
                key={work.id}
                className="flex flex-col gap-4 rounded-lg border p-4 lg:flex-row lg:justify-between"
              >
                <div className="pr-4">
                  <div className="font-medium">{work.title}</div>
                  <div className="mt-1 text-sm text-gray-500">
                    {work.authorName} / {work.category}
                    {work.modelName ? ` / ${work.modelName}` : ''}
                  </div>
                  <div className="mt-3 flex gap-2">
                    {work.imageUrls.slice(0, 3).map((url, index) => (
                      <div key={url} className="relative h-14 w-14 overflow-hidden rounded">
                        <Image
                          src={url}
                          alt={`${work.title}-${index + 1}`}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <ReviewActions
                  note={reviewNotes[`work-${work.id}`] || ''}
                  setNote={(value) => updateReviewNote(`work-${work.id}`, value)}
                  loading={activeReviewId === `work-${work.id}`}
                  onApprove={() => void approveWork(work.id, 'approved')}
                  onReject={() => void approveWork(work.id, 'rejected')}
                  links={[
                    { href: `/admin/works?focus=${work.id}`, label: '查看管理页' },
                    { href: `/works/${work.id}`, label: '查看前台详情' },
                  ]}
                />
              </div>
            ))
          )}
        </CardContent>
        </Card>
      ) : null}

      {activeTab === 'all' || activeTab === 'posts' ? (
        <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle>待审社区内容</CardTitle>
              <CardDescription>社区发帖默认进入审核，拒绝时会自动隐藏。</CardDescription>
            </div>
            <Link href="/admin/community" className="text-sm font-medium text-gray-600 hover:text-gray-900">
              查看管理页
            </Link>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredPosts.length === 0 ? (
            <EmptyState text="当前没有待审社区内容" />
          ) : (
            filteredPosts.map((post) => (
              <div
                key={post.id}
                className="flex flex-col gap-4 rounded-lg border p-4 lg:flex-row lg:justify-between"
              >
                <div className="pr-4">
                  <div className="font-medium">{post.authorName}</div>
                  <div className="mt-1 line-clamp-3 text-sm text-gray-600">{post.content}</div>
                </div>
                <ReviewActions
                  note={reviewNotes[`post-${post.id}`] || ''}
                  setNote={(value) => updateReviewNote(`post-${post.id}`, value)}
                  loading={activeReviewId === `post-${post.id}`}
                  onApprove={() => void approvePost(post.id, 'approved')}
                  onReject={() => void approvePost(post.id, 'rejected')}
                  links={[
                    { href: `/admin/community?focus=${post.id}`, label: '查看管理页' },
                    { href: '/community', label: '查看前台社区' },
                  ]}
                />
              </div>
            ))
          )}
        </CardContent>
        </Card>
      ) : null}

      {activeTab === 'all' || activeTab === 'articles' ? (
        <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle>待审百科投稿</CardTitle>
              <CardDescription>投稿文章通过后会进入前台百科内容。</CardDescription>
            </div>
            <Link href="/admin/encyclopedia" className="text-sm font-medium text-gray-600 hover:text-gray-900">
              查看管理页
            </Link>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredArticles.length === 0 ? (
            <EmptyState text="当前没有待审百科文章" />
          ) : (
            filteredArticles.map((article) => (
              <div
                key={article.id}
                className="flex flex-col gap-4 rounded-lg border p-4 lg:flex-row lg:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3 pr-4">
                  {article.coverImage ? (
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md">
                      <Image
                        src={article.coverImage}
                        alt={article.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="min-w-0">
                    <div className="font-medium">{article.title}</div>
                    <div className="text-sm text-gray-500">
                      {article.type || '未分类'} / {article.author || '匿名用户'} / {article.slug}
                    </div>
                  </div>
                </div>
                <ReviewActions
                  note={reviewNotes[`article-${article.id}`] || ''}
                  setNote={(value) => updateReviewNote(`article-${article.id}`, value)}
                  loading={activeReviewId === `article-${article.id}`}
                  onApprove={() => void approveArticle(article.id, 'approved')}
                  onReject={() => void approveArticle(article.id, 'rejected')}
                  links={[{ href: `/admin/encyclopedia?focus=${article.id}`, label: '查看管理页' }]}
                />
              </div>
            ))
          )}
        </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>最近已处理</CardTitle>
          <CardDescription>方便回看最近通过或驳回的内容，确认审核流转结果。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-900">作品</h3>
            {processedWorks.length === 0 ? (
              <EmptyState text="最近没有已处理作品" />
            ) : (
              processedWorks.slice(0, 6).map((work) => (
                <div key={work.id} className="rounded-lg border p-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="font-medium">{work.title}</div>
                      <div className="mt-1 text-sm text-gray-500">
                        {work.authorName} / {work.category}
                        {work.modelName ? ` / ${work.modelName}` : ''}
                      </div>
                      {work.reviewNote ? (
                        <div className="mt-2 text-xs text-gray-600">备注：{work.reviewNote}</div>
                      ) : null}
                    </div>
                    <div className="flex flex-col items-start gap-2 lg:items-end">
                      <ProcessedBadge status={work.reviewStatus} />
                      {work.reviewedAt ? (
                        <span className="text-xs text-gray-500">
                          {new Date(work.reviewedAt).toLocaleString('zh-CN')}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-900">社区内容</h3>
            {processedPosts.length === 0 ? (
              <EmptyState text="最近没有已处理社区内容" />
            ) : (
              processedPosts.slice(0, 6).map((post) => (
                <div key={post.id} className="rounded-lg border p-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="font-medium">{post.authorName}</div>
                      <div className="mt-1 line-clamp-3 text-sm text-gray-600">{post.content}</div>
                      {post.reviewNote ? (
                        <div className="mt-2 text-xs text-gray-600">备注：{post.reviewNote}</div>
                      ) : null}
                    </div>
                    <div className="flex flex-col items-start gap-2 lg:items-end">
                      <ProcessedBadge status={post.reviewStatus} />
                      {post.reviewedAt ? (
                        <span className="text-xs text-gray-500">
                          {new Date(post.reviewedAt).toLocaleString('zh-CN')}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-900">百科投稿</h3>
            {processedArticles.length === 0 ? (
              <EmptyState text="最近没有已处理百科投稿" />
            ) : (
              processedArticles.slice(0, 6).map((article) => (
                <div key={article.id} className="rounded-lg border p-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="font-medium">{article.title}</div>
                      <div className="mt-1 text-sm text-gray-500">
                        {article.type || '未分类'} / {article.author || '匿名用户'} / {article.slug}
                      </div>
                      {article.reviewNote ? (
                        <div className="mt-2 text-xs text-gray-600">备注：{article.reviewNote}</div>
                      ) : null}
                    </div>
                    <div className="flex flex-col items-start gap-2 lg:items-end">
                      <ProcessedBadge status={article.reviewStatus} />
                      {article.reviewedAt ? (
                        <span className="text-xs text-gray-500">
                          {new Date(article.reviewedAt).toLocaleString('zh-CN')}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-900">模型档案</h3>
            {processedModels.length === 0 ? (
              <EmptyState text="最近没有已处理模型档案" />
            ) : (
              processedModels.slice(0, 6).map((model) => (
                <div key={model.id} className="rounded-lg border p-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="font-medium">{model.name}</div>
                      <div className="mt-1 text-sm text-gray-500">
                        {model.brand} / {model.archiveNumber}
                      </div>
                      {model.reviewNote ? (
                        <div className="mt-2 text-xs text-gray-600">备注：{model.reviewNote}</div>
                      ) : null}
                    </div>
                    <div className="flex flex-col items-start gap-2 lg:items-end">
                      <ProcessedBadge status={model.reviewStatus} />
                      {model.reviewedAt ? (
                        <span className="text-xs text-gray-500">
                          {new Date(model.reviewedAt).toLocaleString('zh-CN')}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
