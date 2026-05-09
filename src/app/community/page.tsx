'use client'

import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  BookOpen,
  ChevronRight,
  CornerDownLeft,
  Hash,
  Heart,
  ImagePlus,
  Loader2,
  MessageSquare,
  Send,
  Share2,
  Sparkles,
  Users,
  X,
} from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { FadeIn } from '@/components/ui/FadeIn'
import { useCurrentUserId } from '@/hooks/useCurrentUserId'

interface Reply {
  id: string
  authorName: string
  content: string
  likes: number
  createdAt: string
}

interface Post {
  id: string
  authorName: string
  authorRole: string | null
  authorRank: number | null
  content: string
  images: string | null
  modelName: string | null
  likes: number
  comments: number
  shares: number
  isHot: boolean
  isOfficial: boolean
  createdAt: string
}

interface Article {
  id: string
  slug: string
  title: string
  views: number
  isHot: boolean
  author: string | null
  category: {
    id: string
    slug: string
    title: string
  }
}

const categoryAccentMap: Record<string, string> = {
  基础知识: '#0ea5e9',
  制作技巧: '#22c55e',
  涂装专题: '#f97316',
  模型历史: '#a855f7',
  default: '#64748b',
}

function formatTimeAgo(dateString: string) {
  const diff = Date.now() - new Date(dateString).getTime()
  const minutes = Math.floor(diff / 60000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟前`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} 小时前`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} 天前`

  return new Date(dateString).toLocaleDateString('zh-CN')
}

function parseImages(images: string | null) {
  if (!images) return [] as string[]

  try {
    const parsed = JSON.parse(images)
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

function buildInitials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || 'M'
}

function mapUploadError(error: string) {
  if (error === 'Please login first') {
    return '请先登录后再上传图片。'
  }
  if (error === 'Invalid file type. Only images are allowed.') {
    return '仅支持上传图片文件。'
  }
  if (error === 'File too large. Max size is 5MB.') {
    return '单张图片不能超过 5MB。'
  }
  return error || '图片上传失败，请稍后重试。'
}

export default function CommunityPage() {
  const currentUserId = useCurrentUserId()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [newPost, setNewPost] = useState('')
  const [modelName, setModelName] = useState('')
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([])
  const [publishError, setPublishError] = useState<string | null>(null)
  const [publishSuccess, setPublishSuccess] = useState<string | null>(null)
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set())
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set())
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [replyError, setReplyError] = useState<string | null>(null)
  const [postReplies, setPostReplies] = useState<Record<string, Reply[]>>({})
  const [replyingLoading, setReplyingLoading] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function loadData() {
      try {
        const [communityResponse, encyclopediaResponse] = await Promise.all([
          fetch('/api/community?limit=20', { cache: 'no-store' }),
          fetch('/api/encyclopedia?limit=4&isHot=true', { cache: 'no-store' }),
        ])

        const [communityData, encyclopediaData] = await Promise.all([
          communityResponse.json(),
          encyclopediaResponse.json(),
        ])

        if (!active) return

        setPosts(communityData.posts || [])
        setArticles(encyclopediaData.articles || [])
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadData()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [previewUrls])

  const hotPostCount = useMemo(
    () => posts.filter((post) => post.isHot || post.isOfficial).length,
    [posts]
  )

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
      .filter((file) => file.type.startsWith('image/'))
      .slice(0, Math.max(0, 6 - selectedFiles.length))

    if (files.length === 0) {
      event.target.value = ''
      return
    }

    const nextPreviewUrls = files.map((file) => URL.createObjectURL(file))
    setSelectedFiles((current) => [...current, ...files])
    setPreviewUrls((current) => [...current, ...nextPreviewUrls])
    setPublishError(null)
    event.target.value = ''
  }

  const removeImage = (index: number) => {
    setSelectedFiles((current) => current.filter((_, currentIndex) => currentIndex !== index))
    setPreviewUrls((current) => {
      const target = current[index]
      if (target) {
        URL.revokeObjectURL(target)
      }
      return current.filter((_, currentIndex) => currentIndex !== index)
    })
    setUploadedUrls((current) => current.filter((_, currentIndex) => currentIndex !== index))
  }

  const uploadPostImages = async () => {
    if (selectedFiles.length === 0) {
      return []
    }

    setUploadingImages(true)
    const urls: string[] = []

    try {
      for (const file of selectedFiles) {
        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })
        const data = await response.json()

        if (!response.ok || !data.url) {
          throw new Error(mapUploadError(data.error))
        }

        urls.push(data.url)
      }

      setUploadedUrls(urls)
      return urls
    } finally {
      setUploadingImages(false)
    }
  }

  const toggleLike = (postId: string) => {
    setLikedPosts((previous) => {
      const next = new Set(previous)

      if (next.has(postId)) {
        next.delete(postId)
      } else {
        next.add(postId)
      }

      return next
    })
  }

  const loadReplies = async (postId: string) => {
    if (postReplies[postId]) return

    try {
      const response = await fetch(`/api/community/replies?postId=${postId}`, {
        cache: 'no-store',
      })
      const data = await response.json()

      setPostReplies((previous) => ({
        ...previous,
        [postId]: data.replies || [],
      }))
    } catch {
      setReplyError('回复列表加载失败，请稍后再试。')
    }
  }

  const toggleReplies = async (postId: string) => {
    const shouldExpand = !expandedReplies.has(postId)

    setExpandedReplies((previous) => {
      const next = new Set(previous)

      if (next.has(postId)) {
        next.delete(postId)
      } else {
        next.add(postId)
      }

      return next
    })

    if (shouldExpand) {
      await loadReplies(postId)
    }
  }

  const resetComposer = () => {
    previewUrls.forEach((url) => URL.revokeObjectURL(url))
    setNewPost('')
    setModelName('')
    setSelectedFiles([])
    setPreviewUrls([])
    setUploadedUrls([])
  }

  const handleSubmitPost = async () => {
    if (!newPost.trim()) return

    setPosting(true)
    setPublishError(null)
    setPublishSuccess(null)

    try {
      const imageUrls =
        uploadedUrls.length === selectedFiles.length && uploadedUrls.length > 0
          ? uploadedUrls
          : await uploadPostImages()

      const response = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newPost,
          modelName,
          imageUrls,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setPublishError(
          data.error === 'Please login first'
            ? '请先登录后再发布内容。'
            : data.error || '发布失败，请稍后重试。'
        )
        return
      }

      resetComposer()
      setPublishSuccess(
        currentUserId
          ? '内容已提交，等待后台审核通过后公开显示。可前往“我的内容”查看进度。'
          : '内容已提交，等待后台审核通过后公开显示。'
      )
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : '发布失败，请稍后重试。')
    } finally {
      setPosting(false)
    }
  }

  const handleReply = async (postId: string) => {
    if (!replyContent.trim()) return

    setReplyingLoading(postId)
    setReplyError(null)

    try {
      const response = await fetch('/api/community/replies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, content: replyContent }),
      })
      const data = await response.json()

      if (!response.ok) {
        setReplyError(
          data.error === 'Please login first'
            ? '请先登录后再回复。'
            : data.error || '回复失败，请稍后再试。'
        )
        return
      }

      setPostReplies((previous) => ({
        ...previous,
        [postId]: [...(previous[postId] || []), data.reply],
      }))
      setPosts((previous) =>
        previous.map((post) =>
          post.id === postId ? { ...post, comments: post.comments + 1 } : post
        )
      )
      setReplyContent('')
      setReplyingTo(null)

      if (!expandedReplies.has(postId)) {
        setExpandedReplies((previous) => new Set(previous).add(postId))
      }
    } catch {
      setReplyError('回复失败，请稍后再试。')
    } finally {
      setReplyingLoading(null)
    }
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 55% 75% at 75% 50%, rgba(14,165,233,0.08) 0%, transparent 68%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-6 py-10">
          <FadeIn direction="down">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl text-white"
                    style={{
                      background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
                    }}
                  >
                    <Users size={22} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-[var(--text-primary)]">社区</h1>
                    <p className="text-sm text-[var(--text-muted)]">
                      分享开盒、拼装、改造和收藏记录，和同好一起把内容做厚。
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-[var(--text-muted)]">
                  <span className="rounded-full px-3 py-1" style={{ background: 'var(--bg-card2)' }}>
                    今日可见帖子 {posts.length}
                  </span>
                  <span className="rounded-full px-3 py-1" style={{ background: 'var(--bg-card2)' }}>
                    热门内容 {hotPostCount}
                  </span>
                  <span className="rounded-full px-3 py-1" style={{ background: 'var(--bg-card2)' }}>
                    精选文章 {articles.length}
                  </span>
                </div>
              </div>
              <div className="grid min-w-[240px] grid-cols-2 gap-3 text-sm lg:w-[320px]">
                <div
                  className="rounded-2xl border border-[var(--border)] p-4"
                  style={{ background: 'var(--bg-card)' }}
                >
                  <div className="mb-1 flex items-center gap-2 text-[var(--text-muted)]">
                    <Sparkles size={14} />
                    活跃交流
                  </div>
                  <div className="text-xl font-semibold text-[var(--text-primary)]">
                    {posts.reduce((total, post) => total + post.comments, 0)}
                  </div>
                </div>
                <div
                  className="rounded-2xl border border-[var(--border)] p-4"
                  style={{ background: 'var(--bg-card)' }}
                >
                  <div className="mb-1 flex items-center gap-2 text-[var(--text-muted)]">
                    <BookOpen size={14} />
                    联动内容
                  </div>
                  <div className="text-xl font-semibold text-[var(--text-primary)]">
                    {articles.reduce((total, article) => total + article.views, 0).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-secondary)]">
          社区发帖采用先审后发。
          {currentUserId ? (
            <button
              type="button"
              onClick={() => window.location.assign(`/user/${currentUserId}`)}
              className="mx-1 font-medium text-[var(--accent2)] transition-opacity hover:opacity-80"
            >
              我的内容
            </button>
          ) : null}
          可以查看待审核、已拒绝和审核备注。
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {articles.length > 0 ? (
              <FadeIn direction="up">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen size={15} className="text-[var(--accent)]" />
                      <h2 className="text-sm font-semibold text-[var(--text-primary)]">精选文章</h2>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] text-[var(--text-muted)]"
                        style={{ background: 'var(--bg-card2)' }}
                      >
                        来自百科内容池
                      </span>
                    </div>
                    <Link
                      href="/encyclopedia"
                      className="flex items-center gap-1 text-xs text-[var(--accent)] transition-colors hover:text-[var(--accent-dim)]"
                    >
                      查看全部 <ChevronRight size={12} />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {articles.map((article) => {
                      const accent =
                        categoryAccentMap[article.category?.title] || categoryAccentMap.default

                      return (
                        <Link
                          key={article.id}
                          href="/encyclopedia"
                          className="group overflow-hidden rounded-xl border border-[var(--border)] transition-all hover:border-[var(--border-hover)]"
                          style={{ background: 'var(--bg-card)' }}
                        >
                          <div
                            className="relative flex h-24 items-center justify-center"
                            style={{
                              background: `linear-gradient(135deg, ${accent}18, var(--bg-card2))`,
                            }}
                          >
                            <BookOpen size={28} className="text-white/20" />
                            <span
                              className="absolute left-3 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-medium"
                              style={{
                                background: `${accent}22`,
                                color: accent,
                              }}
                            >
                              {article.category?.title}
                            </span>
                          </div>
                          <div className="p-3.5">
                            <h3 className="mb-2 line-clamp-2 text-sm font-semibold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                              {article.title}
                            </h3>
                            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                              <span>{article.author || '社区编辑'}</span>
                              <span>{article.views.toLocaleString()} 阅读</span>
                            </div>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              </FadeIn>
            ) : null}

            <FadeIn direction="up" delay={50}>
              <div
                className="rounded-xl border border-[var(--border)] p-5"
                style={{ background: 'var(--bg-card)' }}
              >
                <div className="flex gap-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                    style={{
                      background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
                    }}
                  >
                    M
                  </div>
                  <div className="flex-1 space-y-3">
                    <textarea
                      value={newPost}
                      onChange={(event) => setNewPost(event.target.value)}
                      placeholder="分享你的拼装心得、开盒记录、改造进度或收藏观察。"
                      className="min-h-[120px] w-full resize-none rounded-xl border border-[var(--border)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-all placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]/40"
                      style={{ background: 'var(--bg-base)' }}
                    />
                    <input
                      value={modelName}
                      onChange={(event) => setModelName(event.target.value)}
                      placeholder="可选：关联模型名称，例如 MG 沙扎比 Ver.Ka"
                      className="w-full rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-all placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]/40"
                      style={{ background: 'var(--bg-base)' }}
                    />

                    {previewUrls.length > 0 ? (
                      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                        {previewUrls.map((url, index) => (
                          <div
                            key={url}
                            className="relative aspect-square overflow-hidden rounded-xl border border-[var(--border)]"
                          >
                            <Image
                              src={url}
                              alt={`发帖预览 ${index + 1}`}
                              fill
                              sizes="(max-width: 768px) 50vw, 220px"
                              className="object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {publishError ? <p className="text-sm text-rose-500">{publishError}</p> : null}
                    {publishSuccess ? (
                      <p className="text-sm text-emerald-600">{publishSuccess}</p>
                    ) : null}

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap gap-2 text-xs text-[var(--text-muted)]">
                        <span className="rounded-full px-3 py-1" style={{ background: 'var(--bg-card2)' }}>
                          发帖需登录
                        </span>
                        <span className="rounded-full px-3 py-1" style={{ background: 'var(--bg-card2)' }}>
                          最多 6 张图片
                        </span>
                        <span className="rounded-full px-3 py-1" style={{ background: 'var(--bg-card2)' }}>
                          内容将进入后台审核
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleFiles}
                          className="hidden"
                        />
                        <Button
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={selectedFiles.length >= 6 || uploadingImages || posting}
                        >
                          <ImagePlus size={15} />
                          添加图片
                        </Button>
                        <button
                          type="button"
                          onClick={handleSubmitPost}
                          disabled={posting || uploadingImages || !newPost.trim()}
                          className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white transition-all disabled:cursor-not-allowed disabled:opacity-60"
                          style={{
                            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
                          }}
                        >
                          {posting || uploadingImages ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Send size={16} />
                          )}
                          {uploadingImages ? '上传图片中...' : posting ? '提交中...' : '发布动态'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>

            <div className="space-y-4">
              {loading ? (
                <div
                  className="flex min-h-[240px] items-center justify-center rounded-xl border border-[var(--border)]"
                  style={{ background: 'var(--bg-card)' }}
                >
                  <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
                    <Loader2 size={16} className="animate-spin" />
                    正在加载社区内容...
                  </div>
                </div>
              ) : posts.length === 0 ? (
                <div
                  className="rounded-xl border border-dashed border-[var(--border)] px-6 py-12 text-center"
                  style={{ background: 'var(--bg-card)' }}
                >
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-card2)] text-[var(--text-muted)]">
                    <MessageSquare size={20} />
                  </div>
                  <h3 className="mb-2 text-base font-semibold text-[var(--text-primary)]">
                    暂时还没有公开帖子
                  </h3>
                  <p className="text-sm text-[var(--text-muted)]">
                    登录后可以先发一条动态，审核通过后会显示在这里。
                  </p>
                </div>
              ) : (
                posts.map((post, index) => {
                  const hasReplies = expandedReplies.has(post.id)
                  const replyList = postReplies[post.id] || []
                  const isLiked = likedPosts.has(post.id)
                  const images = parseImages(post.images)

                  return (
                    <FadeIn key={post.id} direction="up" delay={index * 40}>
                      <article
                        className="rounded-xl border border-[var(--border)] p-5"
                        style={{ background: 'var(--bg-card)' }}
                      >
                        <div className="mb-4 flex items-start gap-3">
                          <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                            style={{
                              background: post.isOfficial
                                ? 'linear-gradient(135deg, #475569, #94a3b8)'
                                : 'linear-gradient(135deg, var(--accent), var(--accent2))',
                            }}
                          >
                            {buildInitials(post.authorName)}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-[var(--text-primary)]">
                                {post.authorName}
                              </span>
                              {post.authorRole ? (
                                <span
                                  className="rounded-full px-2 py-0.5 text-[10px] text-[var(--text-muted)]"
                                  style={{ background: 'var(--bg-card2)' }}
                                >
                                  {post.authorRole}
                                </span>
                              ) : null}
                              {post.isOfficial ? (
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                                  官方
                                </span>
                              ) : null}
                              {post.isHot ? (
                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-600">
                                  热门
                                </span>
                              ) : null}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                              <span>{formatTimeAgo(post.createdAt)}</span>
                              {post.authorRank ? <span>积分 {post.authorRank}</span> : null}
                              {post.modelName ? (
                                <span className="inline-flex items-center gap-1">
                                  <Hash size={12} />
                                  {post.modelName}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <p className="whitespace-pre-wrap text-sm leading-7 text-[var(--text-primary)]">
                            {post.content}
                          </p>

                          {images.length > 0 ? (
                            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                              {images.map((url, imageIndex) => (
                                <div
                                  key={`${post.id}-${url}-${imageIndex}`}
                                  className="relative aspect-square overflow-hidden rounded-xl border border-[var(--border)]"
                                >
                                  <Image
                                    src={url}
                                    alt={`${post.authorName} 发布的图片 ${imageIndex + 1}`}
                                    fill
                                    sizes="(max-width: 768px) 50vw, 220px"
                                    className="object-cover"
                                  />
                                </div>
                              ))}
                            </div>
                          ) : null}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
                          <button
                            type="button"
                            onClick={() => toggleLike(post.id)}
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm transition-colors ${
                              isLiked
                                ? 'bg-rose-50 text-rose-500'
                                : 'text-[var(--text-muted)] hover:bg-[var(--bg-card2)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            <Heart size={15} className={isLiked ? 'fill-current' : ''} />
                            {post.likes + (isLiked ? 1 : 0)}
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleReplies(post.id)}
                            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card2)] hover:text-[var(--text-primary)]"
                          >
                            <MessageSquare size={15} />
                            {post.comments}
                          </button>

                          <button
                            type="button"
                            onClick={() => setReplyingTo(replyingTo === post.id ? null : post.id)}
                            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card2)] hover:text-[var(--text-primary)]"
                          >
                            <CornerDownLeft size={15} />
                            回复
                          </button>

                          <button
                            type="button"
                            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card2)] hover:text-[var(--text-primary)]"
                          >
                            <Share2 size={15} />
                            {post.shares}
                          </button>
                        </div>

                        {replyingTo === post.id ? (
                          <div
                            className="mt-4 rounded-xl border border-[var(--border)] p-4"
                            style={{ background: 'var(--bg-base)' }}
                          >
                            <textarea
                              value={replyContent}
                              onChange={(event) => setReplyContent(event.target.value)}
                              placeholder="写下你的补充、提问或交流想法。"
                              className="min-h-[88px] w-full resize-none rounded-xl border border-[var(--border)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-all placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]/40"
                              style={{ background: 'var(--bg-card)' }}
                            />
                            {replyError ? (
                              <p className="mt-2 text-sm text-rose-500">{replyError}</p>
                            ) : null}
                            <div className="mt-3 flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setReplyingTo(null)}
                                className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                              >
                                取消
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReply(post.id)}
                                disabled={replyingLoading === post.id || !replyContent.trim()}
                                className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white transition-all disabled:cursor-not-allowed disabled:opacity-60"
                                style={{
                                  background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
                                }}
                              >
                                {replyingLoading === post.id ? (
                                  <Loader2 size={15} className="animate-spin" />
                                ) : (
                                  <Send size={15} />
                                )}
                                提交回复
                              </button>
                            </div>
                          </div>
                        ) : null}

                        {hasReplies ? (
                          <div
                            className="mt-4 space-y-3 rounded-xl border border-[var(--border)] p-4"
                            style={{ background: 'var(--bg-base)' }}
                          >
                            {replyList.length === 0 ? (
                              <p className="text-sm text-[var(--text-muted)]">
                                还没有回复，欢迎第一个补充观点。
                              </p>
                            ) : (
                              replyList.map((reply) => (
                                <div
                                  key={reply.id}
                                  className="rounded-xl border border-[var(--border)] p-3"
                                  style={{ background: 'var(--bg-card)' }}
                                >
                                  <div className="mb-1 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm font-medium text-[var(--text-primary)]">
                                        {reply.authorName}
                                      </span>
                                      <span className="text-xs text-[var(--text-muted)]">
                                        {formatTimeAgo(reply.createdAt)}
                                      </span>
                                    </div>
                                    <span className="text-xs text-[var(--text-muted)]">
                                      {reply.likes} 赞
                                    </span>
                                  </div>
                                  <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--text-primary)]">
                                    {reply.content}
                                  </p>
                                </div>
                              ))
                            )}
                          </div>
                        ) : null}
                      </article>
                    </FadeIn>
                  )
                })
              )}
            </div>
          </div>

          <aside className="space-y-5">
            <FadeIn direction="up">
              <div
                className="rounded-xl border border-[var(--border)] p-5"
                style={{ background: 'var(--bg-card)' }}
              >
                <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">社区说明</h3>
                <div className="space-y-3 text-sm leading-6 text-[var(--text-muted)]">
                  <p>这里用于沉淀玩家交流内容，前台仅展示审核通过的帖子。</p>
                  <p>作品、投稿、档案的审核链路会继续统一到后台评审中心。</p>
                  <p>如果你要补图、补资料或补充出处，建议同时在帖子里写清模型名称。</p>
                </div>
              </div>
            </FadeIn>

            <FadeIn direction="up" delay={50}>
              <div
                className="rounded-xl border border-[var(--border)] p-5"
                style={{ background: 'var(--bg-card)' }}
              >
                <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">推荐入口</h3>
                <div className="space-y-2">
                  {[
                    { href: '/archive', label: '模型档案库', desc: '查询条目与扩展字段' },
                    { href: '/works', label: '作品库', desc: '查看公开作品与创作展示' },
                    { href: '/submit', label: '投稿入口', desc: '提交长文、攻略或专题稿件' },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center justify-between rounded-xl border border-[var(--border)] px-4 py-3 transition-colors hover:border-[var(--border-hover)]"
                      style={{ background: 'var(--bg-base)' }}
                    >
                      <div>
                        <div className="text-sm font-medium text-[var(--text-primary)]">
                          {item.label}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">{item.desc}</div>
                      </div>
                      <ChevronRight size={16} className="text-[var(--text-muted)]" />
                    </Link>
                  ))}
                </div>
              </div>
            </FadeIn>
          </aside>
        </div>
      </section>
    </div>
  )
}
