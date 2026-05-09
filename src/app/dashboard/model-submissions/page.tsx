'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRightLeft, CheckCircle2, Loader2, RefreshCw, XCircle } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/Badge'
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

type CompareValue = string | number | boolean | null

interface ModelSnapshot {
  id: string
  archiveNumber?: string | null
  name: string
  nameEn?: string | null
  brand: string
  manufacturerId?: string | null
  scale: string
  grade: string
  series: string
  releaseYear: number
  releaseMonth?: number | null
  releasePrice?: number | null
  productCode?: string | null
  originalPriceJPY?: number | null
  originalPriceCNY?: number | null
  currentPriceMinCNY?: number | null
  currentPriceMaxCNY?: number | null
  reprintPlan?: string | null
  reprintDate?: string | null
  reprintPriceJPY?: number | null
  boxDimensions?: string | null
  ageRating?: string | null
  requiresBattery?: boolean
  piecesCount?: number | null
  runnerCount?: number | null
  height?: string | null
  weight?: string | null
  material?: string | null
  paintDifficulty?: string | null
  customizationLevel?: string | null
  assemblyDifficulty?: string | null
  distributionType?: string | null
  rarity?: string | null
  markingType?: string | null
  instructionManual?: string | null
  partsListUrl?: string | null
  boxArtUrl?: string | null
  description?: string | null
  specifications?: string | null
  status?: string | null
  tags?: string[]
  images?: string[]
  thumbnail?: string | null
}

interface SubmissionItem extends Omit<ModelSnapshot, 'id'> {
  id: string
  type: 'create' | 'update'
  reviewStatus: string
  reviewNote?: string | null
  changeReason?: string | null
  createdAt: string
  submitter: {
    id: string
    username: string
  }
  targetModel?: ModelSnapshot | null
}

const COMPARE_FIELDS: Array<{
  key: keyof Omit<ModelSnapshot, 'id'>
  label: string
  kind?: 'currency-jpy' | 'currency-cny' | 'boolean' | 'array'
}> = [
  { key: 'archiveNumber', label: '档案编号' },
  { key: 'name', label: '模型名称' },
  { key: 'nameEn', label: '英文名称' },
  { key: 'brand', label: '品牌' },
  { key: 'scale', label: '比例' },
  { key: 'grade', label: '等级' },
  { key: 'series', label: '系列' },
  { key: 'releaseYear', label: '发售年份' },
  { key: 'releaseMonth', label: '发售月份' },
  { key: 'releasePrice', label: '发售价', kind: 'currency-jpy' },
  { key: 'productCode', label: '产品编号' },
  { key: 'originalPriceJPY', label: '原价 JPY', kind: 'currency-jpy' },
  { key: 'originalPriceCNY', label: '原价 CNY', kind: 'currency-cny' },
  { key: 'currentPriceMinCNY', label: '当前价下限', kind: 'currency-cny' },
  { key: 'currentPriceMaxCNY', label: '当前价上限', kind: 'currency-cny' },
  { key: 'reprintPlan', label: '再版计划' },
  { key: 'reprintDate', label: '再版日期' },
  { key: 'reprintPriceJPY', label: '再版价格', kind: 'currency-jpy' },
  { key: 'boxDimensions', label: '盒规尺寸' },
  { key: 'ageRating', label: '适龄标识' },
  { key: 'requiresBattery', label: '是否需电池', kind: 'boolean' },
  { key: 'piecesCount', label: '零件数' },
  { key: 'runnerCount', label: '板件数' },
  { key: 'height', label: '高度' },
  { key: 'weight', label: '重量' },
  { key: 'material', label: '材质' },
  { key: 'paintDifficulty', label: '喷涂难度' },
  { key: 'customizationLevel', label: '改造空间' },
  { key: 'assemblyDifficulty', label: '组装难度' },
  { key: 'distributionType', label: '发售渠道' },
  { key: 'rarity', label: '稀有度' },
  { key: 'markingType', label: '标识类型' },
  { key: 'instructionManual', label: '说明书链接' },
  { key: 'partsListUrl', label: '零件清单链接' },
  { key: 'boxArtUrl', label: '盒绘链接' },
  { key: 'description', label: '描述' },
  { key: 'specifications', label: '规格说明' },
  { key: 'status', label: '发售状态' },
  { key: 'tags', label: '标签', kind: 'array' },
  { key: 'images', label: '图集', kind: 'array' },
  { key: 'thumbnail', label: '缩略图' },
]

function reviewText(status: string) {
  if (status === 'approved') return '已通过'
  if (status === 'rejected') return '已驳回'
  return '待审核'
}

function reviewVariant(status: string) {
  if (status === 'approved') return 'accent' as const
  if (status === 'rejected') return 'destructive' as const
  return 'secondary' as const
}

function formatValue(value: CompareValue | string[] | undefined, kind?: string) {
  if (Array.isArray(value)) {
    return value.length > 0 ? value.join('、') : '未填写'
  }

  if (value === null || value === undefined || value === '') {
    return '未填写'
  }

  if (kind === 'boolean') {
    return value ? '是' : '否'
  }

  if (kind === 'currency-jpy' && typeof value === 'number') {
    return `JPY ${value.toLocaleString()}`
  }

  if (kind === 'currency-cny' && typeof value === 'number') {
    return `CNY ${value.toLocaleString()}`
  }

  return String(value)
}

function areValuesEqual(
  left: CompareValue | string[] | undefined,
  right: CompareValue | string[] | undefined
) {
  if (Array.isArray(left) || Array.isArray(right)) {
    return JSON.stringify(left || []) === JSON.stringify(right || [])
  }

  return (left ?? null) === (right ?? null)
}

function getChangedFields(item: SubmissionItem) {
  if (item.type !== 'update' || !item.targetModel) {
    return []
  }

  return COMPARE_FIELDS.filter(({ key }) => {
    const currentValue = item.targetModel?.[key]
    const submittedValue = item[key]
    return !areValuesEqual(currentValue, submittedValue)
  }).map((field) => ({
    ...field,
    currentValue: item.targetModel?.[field.key],
    submittedValue: item[field.key],
  }))
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-gray-900">{value}</div>
    </div>
  )
}

export default function AdminModelSubmissionsPage() {
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([])
  const [processed, setProcessed] = useState<SubmissionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})

  async function loadAll() {
    const [pendingRes, allRes] = await Promise.all([
      fetch('/api/admin/model-submissions?reviewStatus=pending&limit=50', {
        cache: 'no-store',
      }),
      fetch('/api/admin/model-submissions?limit=20', {
        cache: 'no-store',
      }),
    ])

    const [pendingData, allData] = await Promise.all([
      pendingRes.json(),
      allRes.json(),
    ])

    setSubmissions((pendingData.submissions || []) as SubmissionItem[])
    setProcessed(
      ((allData.submissions || []) as SubmissionItem[]).filter(
        (item) => item.reviewStatus !== 'pending'
      )
    )
  }

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        await loadAll()
      } catch {
        if (!cancelled) {
          toast.error('获取模型共建审核列表失败')
        }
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

  async function refresh() {
    setRefreshing(true)
    try {
      await loadAll()
    } catch {
      toast.error('刷新失败')
    } finally {
      setRefreshing(false)
    }
  }

  async function reviewSubmission(id: string, reviewStatus: 'approved' | 'rejected') {
    setActiveId(id)
    try {
      const response = await fetch(`/api/admin/model-submissions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewStatus,
          reviewNote: notes[id]?.trim() || undefined,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        toast.error(data.error || '处理审核失败')
        return
      }

      toast.success(reviewStatus === 'approved' ? '已审核通过' : '已驳回该共建记录')
      setNotes((current) => ({ ...current, [id]: '' }))
      await refresh()
    } catch {
      toast.error('处理审核失败')
    } finally {
      setActiveId(null)
    }
  }

  const queueSummary = useMemo(
    () => ({
      total: submissions.length,
      create: submissions.filter((item) => item.type === 'create').length,
      update: submissions.filter((item) => item.type === 'update').length,
    }),
    [submissions]
  )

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
          <h1 className="text-2xl font-bold">模型共建审核</h1>
          <p className="mt-1 text-sm text-gray-500">
            处理 Web 端用户提交的新模型申请和现有档案修订申请。
          </p>
        </div>
        <Button variant="outline" onClick={() => void refresh()} disabled={refreshing}>
          {refreshing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          刷新列表
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="待处理总数" value={queueSummary.total} />
        <StatCard label="新模型申请" value={queueSummary.create} />
        <StatCard label="修订申请" value={queueSummary.update} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>待审核队列</CardTitle>
          <CardDescription>
            审核通过后，新模型会建档；修订申请会在确认差异后覆盖原有字段。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {submissions.length === 0 ? (
            <div className="text-sm text-gray-500">当前没有待审核的模型共建内容。</div>
          ) : (
            submissions.map((item) => {
              const changedFields = getChangedFields(item)

              return (
                <div key={item.id} className="rounded-lg border p-4">
                  <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-4 pr-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-semibold text-gray-900">{item.name}</span>
                          <Badge variant={reviewVariant(item.reviewStatus)} size="sm">
                            {reviewText(item.reviewStatus)}
                          </Badge>
                          <Badge variant="outline" size="sm">
                            {item.type === 'create' ? '新模型' : '修订'}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-500">
                          {item.brand} / {item.archiveNumber || '待生成编号'} / {item.releaseYear}
                        </div>
                        <div className="text-sm text-gray-600">
                          提交人：{item.submitter.username}
                        </div>
                        {item.targetModel ? (
                          <div className="text-sm text-gray-600">
                            原模型：{item.targetModel.name} /{' '}
                            {item.targetModel.archiveNumber || '未设置编号'}
                          </div>
                        ) : null}
                        {item.changeReason ? (
                          <div className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
                            说明：{item.changeReason}
                          </div>
                        ) : null}
                      </div>

                      {item.type === 'update' && item.targetModel ? (
                        <div className="rounded-xl border bg-gray-50/70">
                          <div className="flex items-center gap-2 border-b px-4 py-3 text-sm font-medium text-gray-900">
                            <ArrowRightLeft className="h-4 w-4 text-gray-500" />
                            修订字段对比
                            <span className="text-xs font-normal text-gray-500">
                              共 {changedFields.length} 处变更
                            </span>
                          </div>
                          <div className="space-y-3 p-4">
                            {changedFields.length === 0 ? (
                              <div className="text-sm text-gray-500">
                                这次修订没有检测到字段差异，请确认是否需要驳回或补充说明。
                              </div>
                            ) : (
                              changedFields.map((field) => (
                                <div
                                  key={String(field.key)}
                                  className="grid gap-3 rounded-lg border bg-white p-3 xl:grid-cols-[180px_minmax(0,1fr)_minmax(0,1fr)]"
                                >
                                  <div className="text-sm font-medium text-gray-900">
                                    {field.label}
                                  </div>
                                  <div className="space-y-1 rounded-md bg-gray-50 px-3 py-2">
                                    <div className="text-[11px] uppercase tracking-wide text-gray-400">
                                      当前值
                                    </div>
                                    <div className="break-words text-sm text-gray-700">
                                      {formatValue(field.currentValue, field.kind)}
                                    </div>
                                  </div>
                                  <div className="space-y-1 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2">
                                    <div className="text-[11px] uppercase tracking-wide text-emerald-500">
                                      提交值
                                    </div>
                                    <div className="break-words text-sm text-emerald-800">
                                      {formatValue(field.submittedValue, field.kind)}
                                    </div>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      ) : null}

                      {item.type === 'create' ? (
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                          {COMPARE_FIELDS.slice(0, 15).map((field) => (
                            <div key={String(field.key)} className="rounded-lg border bg-gray-50 p-3">
                              <div className="text-[11px] uppercase tracking-wide text-gray-400">
                                {field.label}
                              </div>
                              <div className="mt-1 break-words text-sm text-gray-800">
                                {formatValue(item[field.key], field.kind)}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <div className="w-full space-y-2 lg:w-[280px]">
                      <div className="space-y-1">
                        <Label className="text-xs text-gray-500">审核备注</Label>
                        <Input
                          value={notes[item.id] || ''}
                          onChange={(event) =>
                            setNotes((current) => ({
                              ...current,
                              [item.id]: event.target.value,
                            }))
                          }
                          placeholder="可选：填写通过说明或驳回原因"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => void reviewSubmission(item.id, 'approved')}
                          disabled={activeId === item.id}
                        >
                          {activeId === item.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                          通过
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void reviewSubmission(item.id, 'rejected')}
                          disabled={activeId === item.id}
                        >
                          {activeId === item.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                          驳回
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs">
                        {item.targetModel ? (
                          <Link
                            href={`/archive/${item.targetModel.id}`}
                            className="text-gray-500 hover:text-gray-900 hover:underline"
                          >
                            查看原档案
                          </Link>
                        ) : null}
                        <Link
                          href="/contribute"
                          className="text-gray-500 hover:text-gray-900 hover:underline"
                        >
                          查看前台入口
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>最近已处理</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {processed.length === 0 ? (
            <div className="text-sm text-gray-500">最近还没有已处理的模型共建记录。</div>
          ) : (
            processed.slice(0, 10).map((item) => (
              <div key={item.id} className="rounded-lg border p-4">
                <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <div className="font-medium text-gray-900">{item.name}</div>
                    <div className="mt-1 text-sm text-gray-500">
                      {item.type === 'create' ? '新模型' : '修订'} / {item.submitter.username}
                    </div>
                    {item.reviewNote ? (
                      <div className="mt-2 text-xs text-gray-600">备注：{item.reviewNote}</div>
                    ) : null}
                  </div>
                  <Badge variant={reviewVariant(item.reviewStatus)} size="sm">
                    {reviewText(item.reviewStatus)}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
