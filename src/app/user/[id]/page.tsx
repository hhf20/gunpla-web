'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Award, BookOpen, FolderKanban, MessageSquare, Trophy, User } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { UserLevelBadge } from '@/components/ui/UserLevelBadge'

interface UserTitle {
  id: string
  name: string
  badge: string
  color: string
}

interface RecentWork {
  id: string
  title: string
  category: string
  tags: string[]
  coverImageUrl?: string | null
  reviewStatus: string
  reviewNote?: string | null
  createdAt: string
}

interface RecentPost {
  id: string
  content: string
  images: string[]
  modelName?: string | null
  reviewStatus: string
  reviewNote?: string | null
  createdAt: string
}

interface RecentArticle {
  id: string
  title: string
  slug: string
  type?: string | null
  coverImage?: string | null
  reviewStatus: string
  reviewNote?: string | null
  createdAt: string
}

interface UserDetail {
  id: string
  username: string
  email?: string | null
  avatar?: string | null
  score: number
  totalScore: number
  contributions: number
  reviews: number
  collections: number
  works: number
  title?: string | null
  level?: {
    name: string
    badge: string
    color: string
    effect?: string | null
    maxScore?: number | null
  } | null
  titles?: UserTitle[]
  viewerIsOwner?: boolean
  contentSummary?: {
    works: {
      total: number
      approved: number
      pending: number
      rejected: number
    }
    posts: {
      total: number
      approved: number
      pending: number
      rejected: number
    }
    articles: {
      total: number
      approved: number
      pending: number
      rejected: number
    }
    modelSubmissions: {
      total: number
      approved: number
      pending: number
      rejected: number
    }
  }
  recentWorks?: RecentWork[]
  recentPosts?: RecentPost[]
  recentArticles?: RecentArticle[]
  recentModelSubmissions?: Array<{
    id: string
    type: 'create' | 'update'
    name: string
    brand: string
    reviewStatus: string
    reviewNote?: string | null
    createdAt: string
    targetModel?: {
      id: string
      name: string
      archiveNumber: string
    } | null
  }>
}

function reviewStatusText(status: string) {
  if (status === 'approved') return '已通过'
  if (status === 'rejected') return '已拒绝'
  return '待审核'
}

function reviewStatusClass(status: string) {
  if (status === 'approved') return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
  if (status === 'rejected') return 'bg-rose-500/10 text-rose-300 border-rose-500/20'
  return 'bg-amber-500/10 text-amber-300 border-amber-500/20'
}

function SummaryRow({
  label,
  total,
  approved,
  pending,
  rejected,
}: {
  label: string
  total: number
  approved: number
  pending: number
  rejected: number
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-medium text-white">{label}</span>
        <span className="text-xs text-slate-400">共 {total} 条</span>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-md bg-emerald-500/10 px-2 py-2 text-emerald-300">
          <div className="text-[11px]">通过</div>
          <div className="mt-1 text-sm font-semibold">{approved}</div>
        </div>
        <div className="rounded-md bg-amber-500/10 px-2 py-2 text-amber-300">
          <div className="text-[11px]">待审</div>
          <div className="mt-1 text-sm font-semibold">{pending}</div>
        </div>
        <div className="rounded-md bg-rose-500/10 px-2 py-2 text-rose-300">
          <div className="text-[11px]">驳回</div>
          <div className="mt-1 text-sm font-semibold">{rejected}</div>
        </div>
      </div>
    </div>
  )
}

export default function UserDetailPage() {
  const params = useParams()
  const userId = params.id as string

  const [user, setUser] = useState<UserDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch(`/api/users/${userId}`)
        if (!res.ok) {
          setUser(null)
          return
        }

        const data = await res.json()
        setUser(data.user ?? null)
      } catch {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    void loadUser()
  }, [userId])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-base)] text-slate-400">
        正在加载用户资料...
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-base)] px-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">未找到用户</h1>
          <p className="mt-2 text-slate-400">这个用户可能不存在，或资料暂时不可用。</p>
        </div>
      </div>
    )
  }

  const titleBadge = user.titles?.[0]

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-white">
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-5xl px-6 py-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-center">
            <Avatar className="h-24 w-24 border border-white/10">
              {user.avatar ? <AvatarImage src={user.avatar} alt={user.username} /> : null}
              <AvatarFallback className="text-2xl">
                {user.username.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-3">
              <div>
                <h1 className="text-3xl font-bold">{user.username}</h1>
                {user.email ? (
                  <p className="mt-1 text-sm text-slate-400">{user.email}</p>
                ) : (
                  <p className="mt-1 text-sm text-slate-400">
                    {user.viewerIsOwner ? '邮箱暂不可用' : '公开资料页'}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <UserLevelBadge
                  level={user.level}
                  title={
                    titleBadge
                      ? { name: titleBadge.name, badge: titleBadge.badge, color: titleBadge.color }
                      : null
                  }
                />
                {user.title ? (
                  <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-300">
                    {user.title}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          {user.viewerIsOwner ? (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/works/upload"
                className="rounded-lg bg-[var(--accent2)] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                上传作品
              </Link>
              <Link
                href="/contribute"
                className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-200 transition-colors hover:bg-white/5"
              >
                提交模型共建
              </Link>
              <Link
                href="/submit"
                className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-200 transition-colors hover:bg-white/5"
              >
                继续投稿
              </Link>
              <Link
                href="/community"
                className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-200 transition-colors hover:bg-white/5"
              >
                去社区发帖
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardBody className="space-y-1">
              <div className="text-xs text-slate-400">当前积分</div>
              <div className="text-2xl font-bold">{user.score}</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="space-y-1">
              <div className="text-xs text-slate-400">累计积分</div>
              <div className="text-2xl font-bold">{user.totalScore}</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="space-y-1">
              <div className="text-xs text-slate-400">贡献</div>
              <div className="text-2xl font-bold">{user.contributions}</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="space-y-1">
              <div className="text-xs text-slate-400">作品</div>
              <div className="text-2xl font-bold">{user.works}</div>
            </CardBody>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="mt-8">
          <TabsList>
            <TabsTrigger value="overview">概览</TabsTrigger>
            <TabsTrigger value="content">我的内容</TabsTrigger>
            <TabsTrigger value="titles">称号</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-white">用户概览</h2>
              </CardHeader>
              <CardBody className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-slate-300">
                    <BookOpen className="h-4 w-4 text-emerald-400" />
                    评测数
                  </div>
                  <div className="mt-2 text-2xl font-bold">{user.reviews}</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-slate-300">
                    <FolderKanban className="h-4 w-4 text-emerald-400" />
                    收藏数
                  </div>
                  <div className="mt-2 text-2xl font-bold">{user.collections}</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-slate-300">
                    <Trophy className="h-4 w-4 text-emerald-400" />
                    当前等级
                  </div>
                  <div className="mt-2 text-lg font-semibold">{user.level?.name || '暂无等级'}</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-slate-300">
                    <User className="h-4 w-4 text-emerald-400" />
                    展示称号
                  </div>
                  <div className="mt-2 text-lg font-semibold">{user.title || '未设置'}</div>
                </div>
              </CardBody>
            </Card>

            {user.viewerIsOwner && user.contentSummary ? (
              <Card>
                <CardHeader>
                  <h2 className="text-lg font-semibold text-white">审核进度</h2>
                </CardHeader>
                <CardBody className="grid gap-4 lg:grid-cols-3">
                  <SummaryRow label="作品" {...user.contentSummary.works} />
                  <SummaryRow label="投稿" {...user.contentSummary.articles} />
                  <SummaryRow label="社区内容" {...user.contentSummary.posts} />
                  <SummaryRow label="模型共建" {...user.contentSummary.modelSubmissions} />
                </CardBody>
              </Card>
            ) : null}
          </TabsContent>

          <TabsContent value="content" className="space-y-6">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-white">最近作品</h2>
              </CardHeader>
              <CardBody className="space-y-3">
                {user.recentWorks && user.recentWorks.length > 0 ? (
                  user.recentWorks.map((work) => (
                    <div key={work.id} className="flex gap-4 rounded-lg border border-white/10 bg-white/5 p-4">
                      {work.coverImageUrl ? (
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg">
                          <Image
                            src={work.coverImageUrl}
                            alt={work.title}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/works/${work.id}`} className="font-medium text-white hover:underline">
                            {work.title}
                          </Link>
                          <span className={`rounded-full border px-2 py-0.5 text-xs ${reviewStatusClass(work.reviewStatus)}`}>
                            {reviewStatusText(work.reviewStatus)}
                          </span>
                        </div>
                        <div className="mt-1 text-sm text-slate-400">{work.category}</div>
                        {work.reviewNote ? (
                          <div className="mt-2 text-xs text-amber-300">审核备注：{work.reviewNote}</div>
                        ) : null}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-white/10 bg-white/5 p-8 text-center text-sm text-slate-400">
                    还没有提交过作品
                  </div>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-white">最近模型共建</h2>
              </CardHeader>
              <CardBody className="space-y-3">
                {user.recentModelSubmissions && user.recentModelSubmissions.length > 0 ? (
                  user.recentModelSubmissions.map((submission) => (
                    <div key={submission.id} className="rounded-lg border border-white/10 bg-white/5 p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-white">{submission.name}</span>
                        <span className={`rounded-full border px-2 py-0.5 text-xs ${reviewStatusClass(submission.reviewStatus)}`}>
                          {reviewStatusText(submission.reviewStatus)}
                        </span>
                      </div>
                      <div className="mt-1 text-sm text-slate-400">
                        {submission.type === 'create'
                          ? `新模型 / ${submission.brand}`
                          : `修订 ${submission.targetModel?.name || '原始模型'} / ${submission.brand}`}
                      </div>
                      {submission.reviewNote ? (
                        <div className="mt-2 text-xs text-amber-300">审核备注：{submission.reviewNote}</div>
                      ) : null}
                    </div>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-white/10 bg-white/5 p-8 text-center text-sm text-slate-400">
                    还没有提交过模型共建
                  </div>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-white">最近投稿</h2>
              </CardHeader>
              <CardBody className="space-y-3">
                {user.recentArticles && user.recentArticles.length > 0 ? (
                  user.recentArticles.map((article) => (
                    <div key={article.id} className="flex gap-4 rounded-lg border border-white/10 bg-white/5 p-4">
                      {article.coverImage ? (
                        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg">
                          <Image
                            src={article.coverImage}
                            alt={article.title}
                            fill
                            sizes="112px"
                            className="object-cover"
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-white">{article.title}</span>
                          <span className={`rounded-full border px-2 py-0.5 text-xs ${reviewStatusClass(article.reviewStatus)}`}>
                            {reviewStatusText(article.reviewStatus)}
                          </span>
                        </div>
                        <div className="mt-1 text-sm text-slate-400">
                          {article.type || '未分类'} / {article.slug}
                        </div>
                        {article.reviewNote ? (
                          <div className="mt-2 text-xs text-amber-300">审核备注：{article.reviewNote}</div>
                        ) : null}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-white/10 bg-white/5 p-8 text-center text-sm text-slate-400">
                    还没有提交过投稿
                  </div>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-white">最近社区内容</h2>
              </CardHeader>
              <CardBody className="space-y-3">
                {user.recentPosts && user.recentPosts.length > 0 ? (
                  user.recentPosts.map((post) => (
                    <div key={post.id} className="rounded-lg border border-white/10 bg-white/5 p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-emerald-400" />
                        <span className={`rounded-full border px-2 py-0.5 text-xs ${reviewStatusClass(post.reviewStatus)}`}>
                          {reviewStatusText(post.reviewStatus)}
                        </span>
                        {post.modelName ? <span className="text-xs text-slate-400">关联模型：{post.modelName}</span> : null}
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-200">{post.content}</p>
                      {post.reviewNote ? (
                        <div className="mt-2 text-xs text-amber-300">审核备注：{post.reviewNote}</div>
                      ) : null}
                    </div>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-white/10 bg-white/5 p-8 text-center text-sm text-slate-400">
                    还没有发布过社区内容
                  </div>
                )}
              </CardBody>
            </Card>
          </TabsContent>

          <TabsContent value="titles">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-white">已获得称号</h2>
              </CardHeader>
              <CardBody>
                {user.titles && user.titles.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {user.titles.map((item) => (
                      <div key={item.id} className="rounded-lg border border-white/10 bg-white/5 p-4">
                        <div className="flex items-center gap-3">
                          <span
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full"
                            style={{
                              color: item.color,
                              border: `1px solid ${item.color}`,
                              backgroundColor: `${item.color}20`,
                            }}
                          >
                            {item.badge}
                          </span>
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                              <Award className="h-3.5 w-3.5" />
                              已解锁
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-white/10 bg-white/5 p-8 text-center text-sm text-slate-400">
                    暂未获得称号
                  </div>
                )}
              </CardBody>
            </Card>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  )
}
