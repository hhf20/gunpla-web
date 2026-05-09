'use client'

import { ChangeEvent, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  AlertCircle,
  BookOpen,
  CheckCircle,
  ChevronRight,
  FileText,
  History,
  Loader2,
  Newspaper,
  Send,
  Upload,
  X,
} from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { useCurrentUserId } from '@/hooks/useCurrentUserId'
import { cn } from '@/lib/utils'

const articleTypes = [
  {
    id: 'tutorial',
    label: '制作教程',
    desc: '分享你的制作流程、技巧和心得',
    icon: BookOpen,
    color: '#3dd690',
    examples: ['喷涂技巧', '旧化教程', '改造指南', '素组心得'],
  },
  {
    id: 'review',
    label: '产品评测',
    desc: '对模型套件进行专业评测',
    icon: FileText,
    color: '#1db8e8',
    examples: ['新品评测', '横向对比', '性价比分析', '套件解读'],
  },
  {
    id: 'news',
    label: '新闻资讯',
    desc: '报道新品发布、展会活动等资讯',
    icon: Newspaper,
    color: '#e84a32',
    examples: ['新品发布', '展会报道', '官方公告', '行业动态'],
  },
  {
    id: 'history',
    label: '历史科普',
    desc: '介绍模型历史、机体设定等背景知识',
    icon: History,
    color: '#e8a832',
    examples: ['机体设定', '历史背景', '品牌故事', '收藏价值'],
  },
] as const

const steps = [
  { id: 'type', label: '选择类型' },
  { id: 'content', label: '填写内容' },
  { id: 'preview', label: '预览提交' },
]

function mapSubmitError(error: string) {
  if (error === 'Please login first') {
    return '请先登录后再投稿'
  }
  if (error === 'Title is required') {
    return '请填写文章标题'
  }
  if (error === 'Content is required') {
    return '请填写正文内容'
  }
  return error || '提交失败，请稍后重试'
}

function mapUploadError(error: string) {
  if (error === 'Please login first') {
    return '请先登录后再上传封面'
  }
  if (error === 'Invalid file type. Only images are allowed.') {
    return '仅支持上传图片文件'
  }
  if (error === 'File too large. Max size is 5MB.') {
    return '图片不能超过 5MB'
  }
  return error || '封面上传失败，请稍后重试'
}

export default function SubmitPage() {
  const currentUserId = useCurrentUserId()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    content: '',
    tags: '',
    coverImage: null as File | null,
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [uploadingCover, setUploadingCover] = useState(false)
  const [coverUploadError, setCoverUploadError] = useState('')
  const [coverPreviewUrl, setCoverPreviewUrl] = useState('')
  const [coverImageUrl, setCoverImageUrl] = useState('')

  const update = (key: string, value: string) =>
    setForm((current) => ({ ...current, [key]: value }))

  const tagList = useMemo(
    () => form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    [form.tags]
  )

  const handleCoverChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setCoverUploadError('')
    setCoverImageUrl('')
    setForm((current) => ({ ...current, coverImage: file }))

    if (coverPreviewUrl) {
      URL.revokeObjectURL(coverPreviewUrl)
    }

    const localPreview = URL.createObjectURL(file)
    setCoverPreviewUrl(localPreview)
    setUploadingCover(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await response.json()

      if (!response.ok || !data.url) {
        setCoverUploadError(mapUploadError(data.error))
        return
      }

      setCoverImageUrl(data.url)
    } catch {
      setCoverUploadError('封面上传失败，请稍后重试')
    } finally {
      setUploadingCover(false)
      event.target.value = ''
    }
  }

  const clearCover = () => {
    if (coverPreviewUrl) {
      URL.revokeObjectURL(coverPreviewUrl)
    }

    setForm((current) => ({ ...current, coverImage: null }))
    setCoverPreviewUrl('')
    setCoverImageUrl('')
    setCoverUploadError('')
  }

  const resetAll = () => {
    setCurrentStep(0)
    setSelectedType(null)
    setForm({
      title: '',
      subtitle: '',
      content: '',
      tags: '',
      coverImage: null,
    })
    setSubmitError('')
    clearCover()
  }

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.content.trim() || uploadingCover) return

    setSubmitting(true)
    setSubmitError('')

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: selectedType,
          title: form.title,
          subtitle: form.subtitle,
          content: form.content,
          tags: form.tags,
          coverImage: coverImageUrl,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        setSubmitError(mapSubmitError(data.error))
        return
      }

      setSubmitted(true)
    } catch {
      setSubmitError('网络异常，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  const selectedTypeInfo = articleTypes.find((type) => type.id === selectedType)

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-base)]">
        <div className="mx-auto max-w-md px-6 text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10">
            <CheckCircle size={40} className="text-emerald-400" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-white">投稿成功</h2>
          <p className="mb-8 text-slate-400">
            感谢你的投稿，管理员会在 24-48 小时内审核。审核结果会通过站内消息通知你，优质内容有机会被推荐到首页。
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setSubmitted(false)
                resetAll()
              }}
            >
              继续投稿
            </Button>
            {currentUserId ? (
              <Button variant="outline" onClick={() => window.location.assign(`/user/${currentUserId}`)}>
                查看我的内容
              </Button>
            ) : null}
            <Button onClick={() => window.location.assign('/encyclopedia')}>
              <BookOpen size={14} className="mr-1.5" />
              浏览百科
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <section
        className="border-b border-[var(--border)]"
        style={{ background: 'linear-gradient(180deg, #090b0e 0%, #0d1117 100%)' }}
      >
        <div className="mx-auto max-w-4xl px-6 py-10">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--gold)] to-amber-600 shadow-[0_0_20px_rgba(232,164,32,0.25)]">
              <Send className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">我要投稿</h1>
              <p className="text-sm text-slate-400">分享你的知识，让更多人受益</p>
            </div>
          </div>

          <div className="mb-6 rounded-2xl border border-[var(--accent2)]/20 bg-[var(--accent2)]/8 px-4 py-3 text-sm text-slate-300">
            投稿内容会先进入后台审核。
            {currentUserId ? (
              <button
                type="button"
                onClick={() => window.location.assign(`/user/${currentUserId}`)}
                className="mx-1 font-medium text-[var(--accent2)] transition-opacity hover:opacity-80"
              >
                我的内容
              </button>
            ) : null}
            可以查看审核状态和备注。
          </div>

          <div className="flex items-center gap-2">
            {steps.map((stepItem, index) => (
              <div key={stepItem.id} className="flex items-center gap-2">
                <div
                  className={cn(
                    'flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all',
                    index === currentStep &&
                      'border border-[var(--accent2)]/30 bg-[var(--accent2)]/10 text-[var(--accent2)]',
                    index < currentStep && 'cursor-pointer text-emerald-400 hover:bg-emerald-500/10',
                    index > currentStep && 'text-slate-600'
                  )}
                >
                  {index < currentStep ? (
                    <CheckCircle size={12} />
                  ) : (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-current/20 text-[10px]">
                      {index + 1}
                    </span>
                  )}
                  {stepItem.label}
                </div>
                {index < steps.length - 1 ? (
                  <ChevronRight size={12} className="text-slate-700" />
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-10">
        {currentStep === 0 ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <h2 className="text-base font-semibold text-white">选择文章类型</h2>
                <p className="mt-0.5 text-[10px] text-slate-500">选择你要投稿的文章类型</p>
              </CardHeader>
              <CardBody>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {articleTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setSelectedType(type.id)}
                      className={cn(
                        'rounded-xl border p-5 text-left transition-all',
                        selectedType === type.id
                          ? 'border-2 shadow-lg'
                          : 'border-[var(--border)] hover:border-white/20'
                      )}
                      style={{
                        background: selectedType === type.id ? `${type.color}10` : 'var(--bg-input)',
                        borderColor: selectedType === type.id ? type.color : undefined,
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                          style={{ background: `${type.color}20` }}
                        >
                          <type.icon size={20} style={{ color: type.color }} />
                        </div>
                        <div>
                          <div className="mb-1 font-semibold text-white">{type.label}</div>
                          <div className="mb-3 text-xs text-slate-400">{type.desc}</div>
                          <div className="flex flex-wrap gap-1">
                            {type.examples.map((example) => (
                              <span
                                key={example}
                                className="rounded bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-500"
                              >
                                {example}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </CardBody>
            </Card>

            <Card className="!bg-[var(--bg-card)]/50">
              <CardBody>
                <div className="flex items-start gap-3">
                  <AlertCircle size={18} className="mt-0.5 shrink-0 text-[var(--gold)]" />
                  <div className="text-sm">
                    <div className="mb-2 font-semibold text-white">投稿须知</div>
                    <ul className="space-y-1.5 text-xs text-slate-400">
                      <li>1. 投稿内容必须为原创，禁止抄袭或洗稿。</li>
                      <li>2. 图片需为自有版权，引用他人图片请注明来源。</li>
                      <li>3. 内容需与塑料模型相关，拒绝无关广告。</li>
                      <li>4. 审核周期一般为 24-48 小时，请耐心等待。</li>
                      <li>5. 优质内容将获得首页推荐和积分奖励。</li>
                    </ul>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        ) : null}

        {currentStep === 1 && selectedTypeInfo ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <h2 className="text-base font-semibold text-white">填写文章内容</h2>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  类型：<span className="text-[var(--accent2)]">{selectedTypeInfo.label}</span>
                </p>
              </CardHeader>
              <CardBody className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-xs text-slate-400">标题 *</label>
                  <input
                    value={form.title}
                    onChange={(event) => update('title', event.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-white outline-none transition-colors placeholder-slate-600 focus:border-[var(--accent2)]/50"
                    placeholder="给文章起一个吸引人的标题"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-400">副标题</label>
                  <input
                    value={form.subtitle}
                    onChange={(event) => update('subtitle', event.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-white outline-none transition-colors placeholder-slate-600 focus:border-[var(--accent2)]/50"
                    placeholder="简短描述文章内容（选填）"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-400">正文内容 *</label>
                  <textarea
                    value={form.content}
                    onChange={(event) => update('content', event.target.value)}
                    rows={12}
                    className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-[var(--accent2)]/50"
                    placeholder="开始写作吧...支持 Markdown 格式"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    支持 Markdown 语法，可使用 `# 标题`、`**加粗**`、列表等格式。
                  </p>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-400">标签</label>
                  <input
                    value={form.tags}
                    onChange={(event) => update('tags', event.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-[var(--accent2)]/50"
                    placeholder="用逗号分隔，例如：喷涂，旧化，MG，教程"
                  />
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-base font-semibold text-white">封面图片</h2>
                <p className="mt-0.5 text-[10px] text-slate-500">上传一张吸引人的封面图</p>
              </CardHeader>
              <CardBody>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleCoverChange}
                  className="hidden"
                />
                {coverPreviewUrl ? (
                  <div className="space-y-3">
                    <div className="relative aspect-[1200/630] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-input)]">
                      <Image
                        src={coverPreviewUrl}
                        alt="投稿封面预览"
                        fill
                        sizes="(max-width: 1024px) 100vw, 768px"
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={clearCover}
                        className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/70"
                      >
                        <X size={15} />
                      </button>
                      {uploadingCover ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                          <div className="inline-flex items-center gap-2 rounded-full bg-black/70 px-4 py-2 text-sm text-white">
                            <Loader2 size={16} className="animate-spin" />
                            正在上传封面
                          </div>
                        </div>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span>{form.coverImage?.name}</span>
                      {coverImageUrl ? <span className="text-emerald-400">已上传，可随投稿一并提交</span> : null}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        更换封面
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="group flex aspect-[1200/630] w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--bg-input)] transition-colors hover:border-[var(--accent2)]/50"
                  >
                    <Upload size={22} className="text-slate-600 group-hover:text-[var(--accent2)]" />
                    <div className="text-center">
                      <div className="text-sm font-medium text-white">点击上传封面图</div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        支持 JPG、PNG、WebP、GIF，最大 5MB
                      </div>
                    </div>
                  </button>
                )}
                {coverUploadError ? (
                  <div className="mt-3 flex items-center gap-2 text-[12px] text-red-400">
                    <AlertCircle size={14} />
                    {coverUploadError}
                  </div>
                ) : null}
                <p className="mt-4 text-[10px] text-slate-500">
                  支持 JPG、PNG、WebP 格式，建议尺寸 1200x630
                </p>
              </CardBody>
            </Card>
          </div>
        ) : null}

        {currentStep === 2 && selectedTypeInfo ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <h2 className="text-base font-semibold text-white">预览</h2>
                <p className="mt-0.5 text-[10px] text-slate-500">确认文章内容后提交</p>
              </CardHeader>
              <CardBody>
                <div className="rounded-xl bg-[var(--bg-input)] p-6">
                  {coverPreviewUrl ? (
                    <div className="relative mb-5 aspect-[1200/630] overflow-hidden rounded-xl border border-[var(--border)]">
                      <Image
                        src={coverPreviewUrl}
                        alt={form.title || '投稿封面预览'}
                        fill
                        sizes="(max-width: 1024px) 100vw, 768px"
                        className="object-cover"
                      />
                    </div>
                  ) : null}

                  <div className="mb-4 flex items-center gap-2">
                    <span
                      className="rounded-full px-2 py-1 text-[10px]"
                      style={{
                        background: `${selectedTypeInfo.color}20`,
                        color: selectedTypeInfo.color,
                      }}
                    >
                      {selectedTypeInfo.label}
                    </span>
                    <span className="text-[10px] text-slate-600">发布后进入审核流程</span>
                  </div>

                  <h3 className="mb-2 text-xl font-bold text-white">{form.title || '文章标题'}</h3>
                  {form.subtitle ? <p className="mb-4 text-sm text-slate-400">{form.subtitle}</p> : null}

                  <div
                    className="mb-6 flex items-center gap-3 border-b pb-4"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent2)]/20 text-sm font-bold"
                      style={{ color: 'var(--accent2)' }}
                    >
                      稿
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">当前登录用户</div>
                      <div className="text-[11px] text-slate-500">投稿后将进入审核流程</div>
                    </div>
                  </div>

                  <div className="whitespace-pre-wrap text-sm text-slate-300">
                    {form.content || '文章正文内容...'}
                  </div>

                  {tagList.length > 0 ? (
                    <div
                      className="mt-6 flex flex-wrap gap-2 border-t pt-4"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      {tagList.map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-white/[0.04] px-2 py-1 text-[11px] text-slate-500"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 flex items-start gap-2 text-[11px] text-slate-400">
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  <p>提交后管理员将在 24-48 小时内审核，优质内容有机会被推荐到首页。</p>
                </div>

                {submitError ? (
                  <div className="mt-3 flex items-center gap-2 text-[12px] text-red-400">
                    <AlertCircle size={14} />
                    {submitError}
                  </div>
                ) : null}
              </CardBody>
            </Card>
          </div>
        ) : null}

        <div className="mt-8 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
          >
            上一步
          </Button>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-sm text-slate-500 transition-colors hover:text-slate-300">
              取消
            </Link>
            {currentStep < steps.length - 1 ? (
              <Button
                onClick={() => setCurrentStep(currentStep + 1)}
                disabled={currentStep === 0 && !selectedType}
              >
                下一步
                <ChevronRight size={14} className="ml-1" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={submitting || uploadingCover || !form.title.trim() || !form.content.trim()}
              >
                {submitting ? (
                  <Loader2 size={14} className="mr-1.5 animate-spin" />
                ) : (
                  <Send size={14} className="mr-1.5" />
                )}
                {submitting ? '提交中...' : '提交投稿'}
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
