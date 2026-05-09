'use client'

import Link from 'next/link'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { FormEvent, useEffect, useMemo, useState } from 'react'
import { CheckCircle2, FilePlus2, Loader2, PencilLine } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card'

type ContributeMode = 'create' | 'update'

interface ModelSummary {
  id: string
  name: string
  archiveNumber: string
  brand: string
}

interface ModelSubmissionItem {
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
}

const initialForm = {
  archiveNumber: '',
  name: '',
  nameEn: '',
  brand: '',
  scale: '1/100',
  grade: 'MG',
  series: '',
  releaseYear: String(new Date().getFullYear()),
  releaseMonth: '',
  releasePrice: '',
  productCode: '',
  originalPriceJPY: '',
  originalPriceCNY: '',
  currentPriceMinCNY: '',
  currentPriceMaxCNY: '',
  reprintPlan: '',
  reprintDate: '',
  reprintPriceJPY: '',
  boxDimensions: '',
  ageRating: '',
  piecesCount: '',
  runnerCount: '',
  height: '',
  weight: '',
  material: '',
  paintDifficulty: '',
  customizationLevel: '',
  assemblyDifficulty: '',
  distributionType: '',
  rarity: '',
  markingType: '',
  instructionManual: '',
  partsListUrl: '',
  boxArtUrl: '',
  description: '',
  specifications: '',
  status: 'released',
  tags: '',
  images: '',
  thumbnail: '',
  changeReason: '',
}

function toOptionalNumber(value: string) {
  const trimmed = value.trim()
  return trimmed ? Number(trimmed) : undefined
}

function statusText(status: string) {
  if (status === 'approved') return '已通过'
  if (status === 'rejected') return '已驳回'
  return '待审核'
}

function statusClass(status: string) {
  if (status === 'approved') return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  if (status === 'rejected') return 'border-rose-200 bg-rose-50 text-rose-700'
  return 'border-amber-200 bg-amber-50 text-amber-700'
}

function mapError(error: string) {
  if (error === 'Please login first') return '请先登录后再提交共建内容。'
  if (error === 'Target model not found') return '要修订的模型不存在或已被删除。'
  if (error === 'Invalid input') return '请检查表单内容后重新提交。'
  return error || '提交失败，请稍后重试。'
}

export default function ContributePage() {
  return (
    <Suspense fallback={<ContributePageFallback />}>
      <ContributePageInner />
    </Suspense>
  )
}

function ContributePageInner() {
  const searchParams = useSearchParams()
  const requestedMode = searchParams.get('mode') === 'update' ? 'update' : 'create'
  const requestedModelId = searchParams.get('modelId') || ''
  const [mode, setMode] = useState<ContributeMode>(requestedMode)
  const [models, setModels] = useState<ModelSummary[]>([])
  const [targetModelId, setTargetModelId] = useState(requestedModelId)
  const [form, setForm] = useState(initialForm)
  const [submissions, setSubmissions] = useState<ModelSubmissionItem[]>([])
  const [loadingModels, setLoadingModels] = useState(true)
  const [loadingSubmissions, setLoadingSubmissions] = useState(true)
  const [loadingPrefill, setLoadingPrefill] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadModels() {
      try {
        const response = await fetch('/api/models?limit=200', { cache: 'no-store' })
        const data = await response.json()
        if (!cancelled) {
          setModels((data.models || []) as ModelSummary[])
        }
      } catch {
        if (!cancelled) {
          setModels([])
        }
      } finally {
        if (!cancelled) {
          setLoadingModels(false)
        }
      }
    }

    async function loadSubmissions() {
      try {
        const response = await fetch('/api/model-submissions', { cache: 'no-store' })
        if (!response.ok) {
          if (!cancelled) setSubmissions([])
          return
        }
        const data = await response.json()
        if (!cancelled) {
          setSubmissions((data.submissions || []) as ModelSubmissionItem[])
        }
      } catch {
        if (!cancelled) {
          setSubmissions([])
        }
      } finally {
        if (!cancelled) {
          setLoadingSubmissions(false)
        }
      }
    }

    void loadModels()
    void loadSubmissions()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function prefillFromTarget() {
      if (mode !== 'update' || !targetModelId) {
        return
      }

      setLoadingPrefill(true)
      setError('')

      try {
        const response = await fetch(`/api/models/${targetModelId}`, { cache: 'no-store' })
        const data = await response.json()

        if (!response.ok || !data.model) {
          if (!cancelled) {
            setError('未找到要修订的模型。')
          }
          return
        }

        const model = data.model
        if (!cancelled) {
          setForm({
            archiveNumber: model.archiveNumber || '',
            name: model.name || '',
            nameEn: model.nameEn || '',
            brand: model.brand || '',
            scale: model.scale || '1/100',
            grade: model.grade || 'MG',
            series: model.series || '',
            releaseYear: model.releaseYear ? String(model.releaseYear) : String(new Date().getFullYear()),
            releaseMonth: model.releaseMonth ? String(model.releaseMonth) : '',
            releasePrice: model.releasePrice ? String(model.releasePrice) : '',
            productCode: model.productCode || '',
            originalPriceJPY: model.originalPriceJPY ? String(model.originalPriceJPY) : '',
            originalPriceCNY: model.originalPriceCNY ? String(model.originalPriceCNY) : '',
            currentPriceMinCNY: model.currentPriceMinCNY ? String(model.currentPriceMinCNY) : '',
            currentPriceMaxCNY: model.currentPriceMaxCNY ? String(model.currentPriceMaxCNY) : '',
            reprintPlan: model.reprintPlan || '',
            reprintDate: model.reprintDate || '',
            reprintPriceJPY: model.reprintPriceJPY ? String(model.reprintPriceJPY) : '',
            boxDimensions: model.boxDimensions || '',
            ageRating: model.ageRating || '',
            piecesCount: model.piecesCount ? String(model.piecesCount) : '',
            runnerCount: model.runnerCount ? String(model.runnerCount) : '',
            height: model.height || '',
            weight: model.weight || '',
            material: model.material || '',
            paintDifficulty: model.paintDifficulty || '',
            customizationLevel: model.customizationLevel || '',
            assemblyDifficulty: model.assemblyDifficulty || '',
            distributionType: model.distributionType || '',
            rarity: model.rarity || '',
            markingType: model.markingType || '',
            instructionManual: model.instructionManual || '',
            partsListUrl: model.partsListUrl || '',
            boxArtUrl: model.boxArtUrl || '',
            description: model.description || '',
            specifications: model.specifications || '',
            status: model.status || 'released',
            tags: model.tags || '',
            images: model.images || '',
            thumbnail: model.thumbnail || '',
            changeReason: '',
          })
        }
      } catch {
        if (!cancelled) {
          setError('加载模型原始资料失败，请稍后重试。')
        }
      } finally {
        if (!cancelled) {
          setLoadingPrefill(false)
        }
      }
    }

    void prefillFromTarget()

    return () => {
      cancelled = true
    }
  }, [mode, targetModelId])

  const selectedModel = useMemo(
    () => models.find((item) => item.id === targetModelId) || null,
    [models, targetModelId]
  )

  function updateField(key: keyof typeof initialForm, value: string) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
    setError('')
    setSubmitSuccess(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setSubmitSuccess(false)

    try {
      const response = await fetch('/api/model-submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: mode,
          targetModelId: mode === 'update' ? targetModelId : undefined,
          archiveNumber: form.archiveNumber || undefined,
          name: form.name,
          nameEn: form.nameEn || undefined,
          brand: form.brand,
          scale: form.scale,
          grade: form.grade,
          series: form.series,
          releaseYear: Number(form.releaseYear),
          releaseMonth: toOptionalNumber(form.releaseMonth),
          releasePrice: toOptionalNumber(form.releasePrice),
          productCode: form.productCode || undefined,
          originalPriceJPY: toOptionalNumber(form.originalPriceJPY),
          originalPriceCNY: toOptionalNumber(form.originalPriceCNY),
          currentPriceMinCNY: toOptionalNumber(form.currentPriceMinCNY),
          currentPriceMaxCNY: toOptionalNumber(form.currentPriceMaxCNY),
          reprintPlan: form.reprintPlan || undefined,
          reprintDate: form.reprintDate || undefined,
          reprintPriceJPY: toOptionalNumber(form.reprintPriceJPY),
          boxDimensions: form.boxDimensions || undefined,
          ageRating: form.ageRating || undefined,
          piecesCount: toOptionalNumber(form.piecesCount),
          runnerCount: toOptionalNumber(form.runnerCount),
          height: form.height || undefined,
          weight: form.weight || undefined,
          material: form.material || undefined,
          paintDifficulty: form.paintDifficulty || undefined,
          customizationLevel: form.customizationLevel || undefined,
          assemblyDifficulty: form.assemblyDifficulty || undefined,
          distributionType: form.distributionType || undefined,
          rarity: form.rarity || undefined,
          markingType: form.markingType || undefined,
          instructionManual: form.instructionManual || undefined,
          partsListUrl: form.partsListUrl || undefined,
          boxArtUrl: form.boxArtUrl || undefined,
          description: form.description || undefined,
          specifications: form.specifications || undefined,
          status: form.status as 'released' | 'announced' | 'discontinued',
          tags: form.tags || undefined,
          images: form.images || undefined,
          thumbnail: form.thumbnail || undefined,
          changeReason: form.changeReason || undefined,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        setError(mapError(data.error))
        return
      }

      setSubmitSuccess(true)
      setForm(initialForm)
      setTargetModelId('')

      const submissionsResponse = await fetch('/api/model-submissions', { cache: 'no-store' })
      if (submissionsResponse.ok) {
        const submissionsData = await submissionsResponse.json()
        setSubmissions((submissionsData.submissions || []) as ModelSubmissionItem[])
      }
    } catch {
      setError('网络异常，请稍后重试。')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)] px-6 py-10">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-[var(--text-primary)]">模型共建</h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              登录用户可以提交新模型，也可以对现有档案发起修订。所有内容都会进入后台审核，通过后再写入前台档案。
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>提交方式</CardTitle>
              <CardDescription>保持现有前台风格，只把共建流程补完整。</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setMode('create')
                  setTargetModelId('')
                  setForm(initialForm)
                }}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  mode === 'create'
                    ? 'border-[var(--accent2)] bg-[var(--bg-card2)]'
                    : 'border-[var(--border)] bg-[var(--bg-card)]'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <FilePlus2 className="h-4 w-4" />
                  提交新模型
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  适合前台尚未收录的新套件、新版本或独立条目。
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('update')}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  mode === 'update'
                    ? 'border-[var(--accent2)] bg-[var(--bg-card2)]'
                    : 'border-[var(--border)] bg-[var(--bg-card)]'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <PencilLine className="h-4 w-4" />
                  修订现有档案
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  适合补充发售日期、再版、价格、规格，或纠正当前条目中的错误信息。
                </p>
              </button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{mode === 'create' ? '新模型资料' : '修订资料'}</CardTitle>
              <CardDescription>
                {mode === 'create'
                  ? '先补最关键的字段，后台审核通过后再作为正式档案发布。'
                  : '先选择要修订的模型，再提交新的字段内容。通过后会覆盖原档案。'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                {mode === 'update' ? (
                  <div className="space-y-2">
                    <label className="block text-sm text-[var(--text-secondary)]">选择要修订的模型</label>
                    <select
                      value={targetModelId}
                      onChange={(event) => setTargetModelId(event.target.value)}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-[var(--text-primary)] outline-none"
                      required
                    >
                      <option value="">{loadingModels ? '正在加载模型列表...' : '请选择模型'}</option>
                      {models.map((model) => (
                        <option key={model.id} value={model.id}>
                          {model.name} / {model.archiveNumber}
                        </option>
                      ))}
                    </select>
                    {selectedModel ? (
                      <p className="text-xs text-[var(--text-muted)]">
                        当前修订目标：{selectedModel.name} / {selectedModel.brand} / {selectedModel.archiveNumber}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField label="档案编号">
                    <input
                      value={form.archiveNumber}
                      onChange={(event) => updateField('archiveNumber', event.target.value)}
                      className="input-base"
                      placeholder="如已有官方编号可填写"
                    />
                  </FormField>
                  <FormField label="品牌" required>
                    <input
                      value={form.brand}
                      onChange={(event) => updateField('brand', event.target.value)}
                      className="input-base"
                      required
                    />
                  </FormField>
                  <FormField label="中文名" required>
                    <input
                      value={form.name}
                      onChange={(event) => updateField('name', event.target.value)}
                      className="input-base"
                      required
                    />
                  </FormField>
                  <FormField label="英文名">
                    <input
                      value={form.nameEn}
                      onChange={(event) => updateField('nameEn', event.target.value)}
                      className="input-base"
                    />
                  </FormField>
                  <FormField label="比例" required>
                    <input
                      value={form.scale}
                      onChange={(event) => updateField('scale', event.target.value)}
                      className="input-base"
                      required
                    />
                  </FormField>
                  <FormField label="等级" required>
                    <input
                      value={form.grade}
                      onChange={(event) => updateField('grade', event.target.value)}
                      className="input-base"
                      required
                    />
                  </FormField>
                  <FormField label="系列" required>
                    <input
                      value={form.series}
                      onChange={(event) => updateField('series', event.target.value)}
                      className="input-base"
                      required
                    />
                  </FormField>
                  <FormField label="发售年份" required>
                    <input
                      value={form.releaseYear}
                      onChange={(event) => updateField('releaseYear', event.target.value)}
                      className="input-base"
                      type="number"
                      required
                    />
                  </FormField>
                  <FormField label="发售月份">
                    <input
                      value={form.releaseMonth}
                      onChange={(event) => updateField('releaseMonth', event.target.value)}
                      className="input-base"
                      type="number"
                      min="1"
                      max="12"
                    />
                  </FormField>
                  <FormField label="发售价">
                    <input
                      value={form.releasePrice}
                      onChange={(event) => updateField('releasePrice', event.target.value)}
                      className="input-base"
                      type="number"
                    />
                  </FormField>
                  <FormField label="产品编号">
                    <input
                      value={form.productCode}
                      onChange={(event) => updateField('productCode', event.target.value)}
                      className="input-base"
                    />
                  </FormField>
                  <FormField label="初版日元价格">
                    <input
                      value={form.originalPriceJPY}
                      onChange={(event) => updateField('originalPriceJPY', event.target.value)}
                      className="input-base"
                      type="number"
                    />
                  </FormField>
                  <FormField label="当前最低价 CNY">
                    <input
                      value={form.currentPriceMinCNY}
                      onChange={(event) => updateField('currentPriceMinCNY', event.target.value)}
                      className="input-base"
                      type="number"
                    />
                  </FormField>
                  <FormField label="当前最高价 CNY">
                    <input
                      value={form.currentPriceMaxCNY}
                      onChange={(event) => updateField('currentPriceMaxCNY', event.target.value)}
                      className="input-base"
                      type="number"
                    />
                  </FormField>
                  <FormField label="再版日期">
                    <input
                      value={form.reprintDate}
                      onChange={(event) => updateField('reprintDate', event.target.value)}
                      className="input-base"
                      placeholder="如 2026-08"
                    />
                  </FormField>
                  <FormField label="盒尺寸">
                    <input
                      value={form.boxDimensions}
                      onChange={(event) => updateField('boxDimensions', event.target.value)}
                      className="input-base"
                    />
                  </FormField>
                  <FormField label="零件数">
                    <input
                      value={form.piecesCount}
                      onChange={(event) => updateField('piecesCount', event.target.value)}
                      className="input-base"
                      type="number"
                    />
                  </FormField>
                  <FormField label="板件数">
                    <input
                      value={form.runnerCount}
                      onChange={(event) => updateField('runnerCount', event.target.value)}
                      className="input-base"
                      type="number"
                    />
                  </FormField>
                </div>

                <FormField label="标签">
                  <input
                    value={form.tags}
                    onChange={(event) => updateField('tags', event.target.value)}
                    className="input-base"
                    placeholder="多个标签可用逗号分隔"
                  />
                </FormField>

                <FormField label="规格补充">
                  <textarea
                    value={form.specifications}
                    onChange={(event) => updateField('specifications', event.target.value)}
                    className="input-base min-h-24 resize-y"
                    placeholder="可填写规格说明、配置说明、武装列表等"
                  />
                </FormField>

                <FormField label="描述">
                  <textarea
                    value={form.description}
                    onChange={(event) => updateField('description', event.target.value)}
                    className="input-base min-h-32 resize-y"
                    placeholder="填写模型简介、来源说明、你确认过的资料内容"
                  />
                </FormField>

                <FormField label={mode === 'create' ? '补充说明' : '修订原因'} required={mode === 'update'}>
                  <textarea
                    value={form.changeReason}
                    onChange={(event) => updateField('changeReason', event.target.value)}
                    className="input-base min-h-24 resize-y"
                    placeholder={
                      mode === 'create'
                        ? '可写明资料来源、补录原因、版本差异等'
                        : '说明哪里有误、你依据什么信息进行了修订'
                    }
                    required={mode === 'update'}
                  />
                </FormField>

                {error ? <p className="text-sm text-rose-500">{error}</p> : null}
                {submitSuccess ? (
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    已提交成功，后台审核通过后会进入正式档案。
                  </div>
                ) : null}

                <div className="flex items-center gap-3">
                  <Button
                    type="submit"
                    disabled={submitting || loadingPrefill}
                  >
                    {submitting || loadingPrefill ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : mode === 'create' ? (
                      <FilePlus2 className="h-4 w-4" />
                    ) : (
                      <PencilLine className="h-4 w-4" />
                    )}
                    {mode === 'create' ? '提交新模型' : '提交修订'}
                  </Button>
                  <Link href="/archive" className="text-sm text-[var(--text-muted)] hover:underline">
                    返回档案库
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>我的最近共建</CardTitle>
              <CardDescription>这里可以看到你最近提交的模型共建记录和审核备注。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {loadingSubmissions ? (
                <div className="text-sm text-[var(--text-muted)]">正在加载共建记录...</div>
              ) : submissions.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--border)] px-4 py-6 text-sm text-[var(--text-muted)]">
                  你还没有提交过模型共建内容。
                </div>
              ) : (
                submissions.map((item) => (
                  <div key={item.id} className="rounded-lg border border-[var(--border)] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-[var(--text-primary)]">
                          {item.name}
                        </div>
                        <div className="mt-1 text-xs text-[var(--text-muted)]">
                          {item.type === 'create' ? '新模型提交' : `修订 ${item.targetModel?.archiveNumber || ''}`}
                        </div>
                      </div>
                      <span className={`rounded-full border px-2 py-0.5 text-xs ${statusClass(item.reviewStatus)}`}>
                        {statusText(item.reviewStatus)}
                      </span>
                    </div>
                    {item.reviewNote ? (
                      <div className="mt-3 text-xs text-[var(--text-secondary)]">
                        审核备注：{item.reviewNote}
                      </div>
                    ) : null}
                    <div className="mt-3 text-xs text-[var(--text-muted)]">
                      提交时间：{new Date(item.createdAt).toLocaleString('zh-CN')}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>共建说明</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-[var(--text-secondary)]">
              <p>1. 新模型不会直接公开，必须经过后台审核。</p>
              <p>2. 对现有档案的修订通过后，会覆盖对应字段内容。</p>
              <p>3. 发售日期、再版日期、发售价、规格等都可以在这里持续补录。</p>
            </CardContent>
          </Card>
        </div>
      </div>
      <style jsx>{`
        .input-base {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid var(--border);
          background: var(--bg-input);
          padding: 0.625rem 1rem;
          font-size: 0.875rem;
          color: var(--text-primary);
          outline: none;
        }
      `}</style>
    </div>
  )
}

function ContributePageFallback() {
  return (
    <div className="min-h-screen bg-[var(--bg-base)] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6 text-sm text-[var(--text-muted)]">
          正在加载模型共建页面...
        </div>
      </div>
    </div>
  )
}

function FormField({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm text-[var(--text-secondary)]">
        {label}
        {required ? <span className="ml-1 text-rose-500">*</span> : null}
      </label>
      {children}
    </div>
  )
}
