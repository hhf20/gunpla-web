'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  AlertCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  Tag,
  Upload,
  X,
} from 'lucide-react'

import SideNav from '@/components/layout/SideNav'
import { useCurrentUserId } from '@/hooks/useCurrentUserId'
import { cn } from '@/lib/utils'
import { WORK_CATEGORIES } from '@/lib/works'

const STEPS = ['选择模型', '上传图片', '填写信息', '预览提交']
const tagSuggestions = ['素组', '喷涂', '旧化', '渗线', '改造', '无缝', '水贴', '场景', '摄影']

interface ModelOption {
  id: string
  label: string
  grade: string
  scale: string
  brand: string
}

interface ModelSearchResponse {
  models?: Array<{
    id: string
    name: string
    grade: string
    scale: string
    brand: string
  }>
}

async function searchModels(keyword: string) {
  const response = await fetch(`/api/models?search=${encodeURIComponent(keyword)}&limit=8`)
  const data: ModelSearchResponse = await response.json()

  return (data.models || []).map((model) => ({
    id: model.id,
    label: model.name,
    grade: model.grade,
    scale: model.scale,
    brand: model.brand,
  }))
}

function mapUploadError(error: string) {
  if (error === 'Please login first') {
    return '请先登录后再上传作品图片'
  }
  if (error === 'Invalid file type. Only images are allowed.') {
    return '仅支持上传图片文件'
  }
  if (error === 'File too large. Max size is 5MB.') {
    return '单张图片不能超过 5MB'
  }
  return error || '图片上传失败'
}

export default function UploadWorkPage() {
  const currentUserId = useCurrentUserId()
  const [step, setStep] = useState(0)
  const [selectedModel, setSelectedModel] = useState<ModelOption | null>(null)
  const [modelSearch, setModelSearch] = useState('')
  const [searchResults, setSearchResults] = useState<ModelOption[]>([])
  const [searching, setSearching] = useState(false)
  const [photos, setPhotos] = useState<File[]>([])
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([])
  const [coverIndex, setCoverIndex] = useState(0)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>(WORK_CATEGORIES[0])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const keyword = modelSearch.trim()
    if (!keyword) {
      return
    }

    let cancelled = false

    const timer = setTimeout(async () => {
      setSearching(true)
      try {
        const result = await searchModels(keyword)
        if (!cancelled) {
          setSearchResults(result)
        }
      } catch {
        if (!cancelled) {
          setSearchResults([])
        }
      } finally {
        if (!cancelled) {
          setSearching(false)
        }
      }
    }, 300)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [modelSearch])

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [previewUrls])

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files) return

      const accepted = Array.from(files)
        .filter((file) => file.type.startsWith('image/'))
        .slice(0, 9 - photos.length)
      const urls = accepted.map((file) => URL.createObjectURL(file))

      setPhotos((current) => [...current, ...accepted])
      setPreviewUrls((current) => [...current, ...urls])
    },
    [photos.length]
  )

  const removePhoto = (index: number) => {
    setPhotos((current) => current.filter((_, currentIndex) => currentIndex !== index))
    setPreviewUrls((current) => {
      const target = current[index]
      if (target) {
        URL.revokeObjectURL(target)
      }
      return current.filter((_, currentIndex) => currentIndex !== index)
    })
    setUploadedUrls((current) => current.filter((_, currentIndex) => currentIndex !== index))
    setCoverIndex((current) => {
      if (index === current) return 0
      if (index < current) return current - 1
      return current
    })
  }

  const toggleTag = (tag: string) => {
    setSelectedTags((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]
    )
  }

  const canNext = () => {
    if (step === 0) return !!selectedModel
    if (step === 1) return photos.length > 0
    if (step === 2) return title.trim().length > 0
    return true
  }

  async function uploadAllImages() {
    const urls: string[] = []

    for (const file of photos) {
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
  }

  async function handleSubmit() {
    if (submitting) return

    try {
      setSubmitting(true)
      setSubmitError('')

      const imageUrls =
        uploadedUrls.length === photos.length && uploadedUrls.length > 0
          ? uploadedUrls
          : await uploadAllImages()

      const response = await fetch('/api/works', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          category: selectedCategory,
          tags: selectedTags,
          modelId: selectedModel?.id,
          imageUrls,
          coverIndex,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        setSubmitError(
          data.error === 'Please login first'
            ? '请先登录后再提交作品'
            : data.error || '作品提交失败'
        )
        return
      }

      setSubmitted(true)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : '作品提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="flex" style={{ minHeight: 'calc(100vh - 56px)' }}>
        <SideNav />
        <div className="flex flex-1 items-center justify-center">
          <div className="mx-auto max-w-md px-6 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10">
              <CheckCircle size={40} className="text-emerald-400" />
            </div>
            <h2 className="mb-2 text-2xl font-bold text-white">作品提交成功</h2>
            <p className="mb-8 text-slate-400">
              作品已进入审核队列，审核通过后会展示在作品库中。
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/works"
                className="rounded-lg px-5 py-2.5 text-[13px] font-semibold text-white"
                style={{ background: 'var(--accent2)' }}
              >
                查看作品库
              </Link>
              {currentUserId ? (
                <button
                  onClick={() => window.location.assign(`/user/${currentUserId}`)}
                  className="rounded-lg border border-white/10 px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/5"
                >
                  查看我的内容
                </button>
              ) : null}
              <button
                onClick={() => {
                  setSubmitted(false)
                  setStep(0)
                  setSelectedModel(null)
                  setPhotos([])
                  setPreviewUrls([])
                  setUploadedUrls([])
                  setTitle('')
                  setDescription('')
                  setSelectedTags([])
                }}
                className="rounded-lg border border-white/10 px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/5"
              >
                继续上传
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const shouldShowSearchPanel = Boolean(modelSearch.trim())

  return (
    <div className="flex" style={{ minHeight: 'calc(100vh - 56px)' }}>
      <SideNav />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <h1 className="text-lg font-bold text-white">上传作品</h1>
            <p className="mt-0.5 text-[12px] text-slate-500">
              把你的制作成果提交到作品库，审核通过后前台即可展示。
            </p>
          </div>
          <Link
            href="/works"
            className="flex items-center gap-1.5 text-[12px] text-slate-500 transition-colors hover:text-white"
          >
            <ChevronLeft size={14} />
            返回作品库
          </Link>
        </div>

        <div className="border-b px-6 py-3 text-sm text-slate-400" style={{ borderColor: 'var(--border)' }}>
          作品会先进入审核队列。
          {currentUserId ? (
            <button
              type="button"
              onClick={() => window.location.assign(`/user/${currentUserId}`)}
              className="mx-1 font-medium text-[var(--accent2)] transition-opacity hover:opacity-80"
            >
              我的内容
            </button>
          ) : null}
          可以查看审核状态和审核备注。
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-2xl px-6 py-8">
            <div className="mb-10 flex items-center">
              {STEPS.map((item, index) => (
                <div key={item} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center">
                    <div
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-bold transition-colors',
                        index < step
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : index === step
                            ? 'bg-white/10 text-white ring-2 ring-white/30'
                            : 'bg-white/5 text-slate-600'
                      )}
                    >
                      {index < step ? <CheckCircle size={14} /> : index + 1}
                    </div>
                    <span
                      className={cn(
                        'mt-1.5 text-[10px]',
                        index === step ? 'text-white' : 'text-slate-500'
                      )}
                    >
                      {item}
                    </span>
                  </div>
                  {index < STEPS.length - 1 ? (
                    <div
                      className={cn(
                        'mx-2 h-px flex-1',
                        index < step ? 'bg-emerald-500/40' : 'bg-white/10'
                      )}
                    />
                  ) : null}
                </div>
              ))}
            </div>

            {step === 0 ? (
              <div className="space-y-5">
                <div>
                  <h2 className="mb-1 text-[15px] font-semibold text-white">选择对应模型</h2>
                  <p className="text-[12px] text-slate-500">
                    优先把作品关联到模型档案，方便前台聚合展示。
                  </p>
                </div>
                <div className="relative">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    type="text"
                    value={modelSearch}
                    onChange={(event) => setModelSearch(event.target.value)}
                    placeholder="搜索模型名称或档案编号"
                    className="w-full rounded-lg px-9 py-2.5 text-[13px] text-white outline-none transition-all"
                    style={{ background: 'var(--bg-card2)', border: '1px solid var(--border)' }}
                  />

                  {shouldShowSearchPanel ? (
                    searching ? (
                      <div
                        className="absolute left-0 right-0 top-full z-10 mt-1 flex items-center justify-center rounded-lg py-4"
                        style={{ background: 'var(--bg-card2)', border: '1px solid var(--border)' }}
                      >
                        <Loader2 size={16} className="animate-spin text-slate-500" />
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div
                        className="absolute left-0 right-0 top-full z-10 mt-1 overflow-hidden rounded-lg"
                        style={{ background: 'var(--bg-card2)', border: '1px solid var(--border)' }}
                      >
                        {searchResults.map((model) => (
                          <button
                            key={model.id}
                            onClick={() => {
                              setSelectedModel(model)
                              setModelSearch('')
                              setSearchResults([])
                            }}
                            className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.05]"
                          >
                            <div
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-white/5 text-[10px] font-bold"
                              style={{ color: 'var(--accent2)' }}
                            >
                              {model.grade}
                            </div>
                            <div>
                              <div className="text-[13px] font-medium text-white">{model.label}</div>
                              <div className="text-[11px] text-slate-500">
                                {model.scale} / {model.brand}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div
                        className="absolute left-0 right-0 top-full z-10 mt-1 rounded-lg px-4 py-3 text-[12px] text-slate-500"
                        style={{ background: 'var(--bg-card2)', border: '1px solid var(--border)' }}
                      >
                        未找到相关模型
                      </div>
                    )
                  ) : null}
                </div>

                {selectedModel ? (
                  <div
                    className="flex items-center gap-4 rounded-lg p-4"
                    style={{
                      background: 'var(--bg-card2)',
                      border: '1px solid rgba(61,214,144,0.3)',
                    }}
                  >
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/5 text-[11px] font-black"
                      style={{ color: 'var(--gold)' }}
                    >
                      {selectedModel.grade}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-bold text-white">{selectedModel.label}</div>
                      <div className="text-[12px] text-slate-500">
                        {selectedModel.scale} / {selectedModel.brand}
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedModel(null)}
                      className="rounded p-1.5 text-slate-500 transition-colors hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            {step === 1 ? (
              <div className="space-y-5">
                <div>
                  <h2 className="mb-1 text-[15px] font-semibold text-white">上传作品图片</h2>
                  <p className="text-[12px] text-slate-500">
                    最多 9 张，支持 JPG、PNG、WebP，第一张或你指定的封面会用于列表展示。
                  </p>
                </div>

                <div
                  onDragOver={(event) => {
                    event.preventDefault()
                    setDragOver(true)
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(event) => {
                    event.preventDefault()
                    setDragOver(false)
                    handleFiles(event.dataTransfer.files)
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 transition-all',
                    dragOver
                      ? 'border-emerald-400 bg-emerald-500/5'
                      : 'border-white/10 hover:border-white/20'
                  )}
                  style={{ background: 'var(--bg-card2)' }}
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5">
                    <Upload size={24} className="text-slate-500" />
                  </div>
                  <div className="text-[14px] font-medium text-white">拖拽图片到这里，或点击上传</div>
                  <div className="text-[12px] text-slate-500">{photos.length}/9 张已添加</div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(event) => handleFiles(event.target.files)}
                    className="hidden"
                  />
                </div>

                {previewUrls.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2">
                    {previewUrls.map((url, index) => (
                      <div
                        key={url}
                        className="group relative aspect-square overflow-hidden rounded-lg"
                        style={{ background: 'var(--bg-card2)' }}
                      >
                        <Image
                          src={url}
                          alt={`作品预览 ${index + 1}`}
                          fill
                          sizes="(max-width: 768px) 33vw, 180px"
                          className="object-cover"
                        />
                        {index === coverIndex ? (
                          <div className="absolute left-2 top-2 rounded bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
                            封面
                          </div>
                        ) : null}
                        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            onClick={() => setCoverIndex(index)}
                            className="rounded bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/20"
                          >
                            {index === coverIndex ? '当前封面' : '设为封面'}
                          </button>
                          <button
                            onClick={() => removePhoto(index)}
                            className="rounded bg-red-500/20 p-1.5 text-red-400 transition-colors hover:bg-red-500/30"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div>
                  <div className="mb-2 text-[12px] text-slate-400">作品类型</div>
                  <div className="flex flex-wrap gap-2">
                    {WORK_CATEGORIES.map((category) => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={cn(
                          'rounded-full px-3 py-1.5 text-[12px] font-medium transition-all',
                          selectedCategory === category
                            ? 'bg-white/15 text-white'
                            : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                        )}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-5">
                <div>
                  <h2 className="mb-1 text-[15px] font-semibold text-white">完善作品信息</h2>
                  <p className="text-[12px] text-slate-500">
                    标题、说明和标签越完整，后续前台展示和搜索越稳定。
                  </p>
                </div>
                <div>
                  <label className="mb-1.5 block text-[12px] text-slate-400">
                    作品标题 <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="例如：RX-93 ν高达 Ver.Ka 素组展示"
                    maxLength={60}
                    className="w-full rounded-lg px-4 py-2.5 text-[13px] text-white outline-none"
                    style={{ background: 'var(--bg-card2)', border: '1px solid var(--border)' }}
                  />
                  <div className="mt-1 text-right text-[10px] text-slate-600">{title.length}/60</div>
                </div>
                <div>
                  <label className="mb-1.5 block text-[12px] text-slate-400">详细描述</label>
                  <textarea
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="分享制作过程、用到的工具、喷涂方案、改造点和完成感受。"
                    rows={5}
                    maxLength={500}
                    className="w-full resize-none rounded-lg px-4 py-2.5 text-[13px] text-white outline-none"
                    style={{ background: 'var(--bg-card2)', border: '1px solid var(--border)' }}
                  />
                  <div className="mt-1 text-right text-[10px] text-slate-600">
                    {description.length}/500
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-[12px] text-slate-400">
                    <Tag size={12} />
                    添加标签
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tagSuggestions.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-[12px] font-medium transition-all',
                          selectedTags.includes(tag)
                            ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
                            : 'border-transparent bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                        )}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="space-y-5">
                <div>
                  <h2 className="mb-1 text-[15px] font-semibold text-white">确认并提交</h2>
                  <p className="text-[12px] text-slate-500">
                    提交后会进入后台审核，审核通过后前台作品库可见。
                  </p>
                </div>
                <div className="overflow-hidden rounded-xl" style={{ border: '1px solid var(--border)' }}>
                  {previewUrls[coverIndex] ? (
                    <div className="relative aspect-video w-full">
                      <Image
                        src={previewUrls[coverIndex]}
                        alt={title || '作品封面预览'}
                        fill
                        sizes="(max-width: 1024px) 100vw, 960px"
                        className="object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="space-y-3 p-5" style={{ background: 'var(--bg-card2)' }}>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
                        {selectedCategory}
                      </span>
                      {selectedTags.slice(0, 3).map((tag) => (
                        <span key={tag} className="text-[10px] text-slate-500">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-[16px] font-bold text-white">{title || '作品标题'}</h3>
                    {description ? (
                      <p className="text-[13px] leading-relaxed text-slate-400">{description}</p>
                    ) : null}
                    <div className="flex items-center gap-2 border-t pt-2" style={{ borderColor: 'var(--border)' }}>
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-bold text-emerald-400">
                        {selectedModel?.grade?.slice(0, 1) || '模'}
                      </div>
                      <span className="text-[12px] text-slate-500">
                        {selectedModel?.label || '未关联模型'}
                      </span>
                    </div>
                  </div>
                </div>
                <div
                  className="flex items-start gap-2.5 rounded-lg p-3.5"
                  style={{
                    background: 'rgba(232,164,32,0.06)',
                    border: '1px solid rgba(232,164,32,0.2)',
                  }}
                >
                  <AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-400" />
                  <div className="text-[12px] leading-relaxed text-slate-400">
                    <span className="font-medium text-amber-400">注意：</span>
                    请确认上传内容为你本人可发布的作品图片与文字说明。审核通过后会展示在前台作品库中。
                  </div>
                </div>
                {submitError ? (
                  <div className="flex items-center gap-2 text-[12px] text-red-400">
                    <AlertCircle size={14} />
                    {submitError}
                  </div>
                ) : null}
              </div>
            ) : null}

            <div
              className="mt-10 flex items-center justify-between border-t pt-6"
              style={{ borderColor: 'var(--border)' }}
            >
              <button
                onClick={() => setStep((current) => Math.max(0, current - 1))}
                disabled={step === 0}
                className="flex items-center gap-2 rounded-lg border border-transparent px-5 py-2.5 text-[13px] font-semibold text-slate-400 transition-colors hover:border-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={14} />
                上一步
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  onClick={() => setStep((current) => current + 1)}
                  disabled={!canNext()}
                  className="flex items-center gap-2 rounded-lg px-5 py-2.5 text-[13px] font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-30"
                  style={{ background: canNext() ? 'var(--accent2)' : undefined }}
                >
                  下一步
                  <ChevronRight size={14} />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex items-center gap-2 rounded-lg px-6 py-2.5 text-[13px] font-semibold text-white"
                  style={{ background: 'var(--accent2)' }}
                >
                  {submitting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Upload size={14} />
                  )}
                  {submitting ? '提交中...' : '确认上传'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
