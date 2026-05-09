'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  BookText,
  Calendar,
  ExternalLink,
  Factory,
  ImageIcon,
  ListTree,
  Package,
  Star,
  Tag,
  TrendingUp,
} from 'lucide-react'

interface Armament {
  id: string
  name: string
  nameEn?: string | null
  description?: string | null
  count: number
}

interface RelatedVariant {
  id: string
  modelNumber: string
  name: string
  scale: string
  grade: string
  releaseYear: number
}

interface SpecificationItem {
  name?: string
  description?: string
  count?: number
}

interface ModelDetail {
  id: string
  archiveNumber: string
  name: string
  nameEn?: string | null
  brand: string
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
  status: string
  thumbnail?: string | null
  rating: number
  ratingCount: number
  manufacturer?: {
    id: string
    name: string
    slug?: string
  } | null
  armaments?: Armament[]
  relatedVariants?: RelatedVariant[]
}

function hasValue(value: string | number | null | undefined | boolean) {
  return value !== undefined && value !== null && value !== ''
}

function formatReleaseDate(year?: number | null, month?: number | null) {
  if (!year) return '未填写'
  if (!month) return String(year)
  return `${year}.${String(month).padStart(2, '0')}`
}

function formatCurrency(value?: number | null, unit = 'JPY') {
  if (!value) return '未填写'
  return `${unit} ${value.toLocaleString()}`
}

function formatMarketRange(min?: number | null, max?: number | null) {
  if (!min && !max) return '未填写'
  if (min && max) return `CNY ${min.toLocaleString()} - ${max.toLocaleString()}`
  if (min) return `CNY ${min.toLocaleString()} 起`
  return `CNY ${max?.toLocaleString()}`
}

function formatStatus(status?: string | null) {
  if (!status) return '未填写'

  const statusMap: Record<string, string> = {
    released: '已发售',
    announced: '已公布',
    discontinued: '已停产',
    pending: '待发布',
  }

  return statusMap[status] ?? status
}

function parseSpecifications(model: ModelDetail | null): SpecificationItem[] {
  if (!model?.specifications) return []

  try {
    const parsed = JSON.parse(model.specifications)

    if (Array.isArray(parsed)) {
      return parsed
    }

    if (parsed && typeof parsed === 'object') {
      return Object.entries(parsed).map(([name, description]) => ({
        name,
        description:
          typeof description === 'string' ? description : JSON.stringify(description),
      }))
    }

    return []
  } catch {
    return [{ description: model.specifications }]
  }
}

function ResourceLinks({
  instructionManual,
  partsListUrl,
  boxArtUrl,
}: {
  instructionManual?: string | null
  partsListUrl?: string | null
  boxArtUrl?: string | null
}) {
  const items = [
    {
      label: '说明书',
      href: instructionManual,
      icon: BookText,
      helper: '查看产品说明书或装配手册',
    },
    {
      label: '零件清单',
      href: partsListUrl,
      icon: ListTree,
      helper: '查看板件与零件拆分信息',
    },
    {
      label: '盒绘图',
      href: boxArtUrl,
      icon: ImageIcon,
      helper: '查看包装盒绘或官方展示图',
    },
  ].filter((item) => hasValue(item.href))

  if (items.length === 0) {
    return null
  }

  return (
    <div
      className="rounded-xl border p-5"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
    >
      <h2
        className="mb-4 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider"
        style={{ color: 'var(--text-secondary)' }}
      >
        <span
          className="inline-block h-3.5 w-[3px] rounded-full"
          style={{ background: 'linear-gradient(to bottom, var(--accent), var(--accent2))' }}
        />
        扩展资料
      </h2>

      <div className="grid gap-3 sm:grid-cols-3">
        {items.map(({ label, href, icon: Icon, helper }) => (
          <a
            key={label}
            href={href as string}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border px-4 py-3 transition-colors hover:border-[var(--accent2)]"
            style={{ borderColor: 'var(--border)', background: 'rgba(255,255,255,0.02)' }}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--text-primary)]">
                <Icon size={15} style={{ color: 'var(--accent2)' }} />
                {label}
              </span>
              <ExternalLink size={13} style={{ color: 'var(--text-muted)' }} />
            </div>
            <div className="mt-2 text-[12px] leading-5 text-[var(--text-secondary)]">{helper}</div>
          </a>
        ))}
      </div>
    </div>
  )
}

function InfoGrid({
  title,
  items,
}: {
  title: string
  items: Array<{ label: string; value?: string | number | null }>
}) {
  const visibleItems = items.filter((item) => hasValue(item.value))

  if (visibleItems.length === 0) {
    return null
  }

  return (
    <div
      className="rounded-xl border p-5"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
    >
      <h2
        className="mb-4 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider"
        style={{ color: 'var(--text-secondary)' }}
      >
        <span
          className="inline-block h-3.5 w-[3px] rounded-full"
          style={{ background: 'linear-gradient(to bottom, var(--accent), var(--accent2))' }}
        />
        {title}
      </h2>

      <div className="grid gap-3 sm:grid-cols-2">
        {visibleItems.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border px-4 py-3"
            style={{ borderColor: 'var(--border)', background: 'rgba(255,255,255,0.02)' }}
          >
            <div className="text-[11px] text-[var(--text-muted)]">{item.label}</div>
            <div className="mt-1 text-[13px] font-semibold text-[var(--text-primary)]">
              {item.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ArchiveDetailPage() {
  const params = useParams()
  const modelId = params.id as string

  const [model, setModel] = useState<ModelDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function loadModel() {
      try {
        const res = await fetch(`/api/models/${modelId}`)
        if (!res.ok) {
          if (!cancelled) {
            setModel(null)
          }
          return
        }

        const data = await res.json()
        if (!cancelled) {
          setModel(data.model ?? null)
        }
      } catch {
        if (!cancelled) {
          setModel(null)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadModel()

    return () => {
      cancelled = true
    }
  }, [modelId])

  const parsedSpecifications = parseSpecifications(model)

  if (loading) {
    return (
      <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div
            className="mb-8 h-5 w-32 animate-pulse rounded-lg"
            style={{ background: 'var(--bg-card2)' }}
          />
          <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
            <div
              className="h-80 animate-pulse rounded-2xl"
              style={{ background: 'var(--bg-card)' }}
            />
            <div className="space-y-4">
              <div className="h-4 w-24 animate-pulse rounded" style={{ background: 'var(--bg-card2)' }} />
              <div className="h-10 w-3/4 animate-pulse rounded" style={{ background: 'var(--bg-card2)' }} />
              <div className="h-4 w-1/2 animate-pulse rounded" style={{ background: 'var(--bg-card2)' }} />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!model) {
    return (
      <div
        className="flex min-h-screen items-center justify-center px-6"
        style={{ background: 'var(--bg-base)' }}
      >
        <div className="text-center">
          <div
            className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
          >
            <Package size={32} style={{ color: 'var(--text-muted)' }} />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-[var(--text-primary)]">未找到模型</h1>
          <p className="mb-6 text-sm text-[var(--text-secondary)]">
            无法找到对应的模型档案。
          </p>
          <Link
            href="/archive"
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
            style={{ background: 'linear-gradient(135deg, var(--accent-dim), var(--accent))' }}
          >
            <ArrowLeft size={14} />
            返回档案库
          </Link>
        </div>
      </div>
    )
  }

  const ratingStars = Math.round(model.rating)
  const quickFacts = [
    { label: '档案编号', value: model.archiveNumber, accent: true },
    { label: '等级 / 比例', value: `${model.grade} / ${model.scale}` },
    { label: '系列', value: model.series },
    { label: '发售日期', value: formatReleaseDate(model.releaseYear, model.releaseMonth) },
    { label: '模型状态', value: formatStatus(model.status) },
  ]

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      <div
        className="border-b px-6 py-3"
        style={{ background: 'rgba(9,9,11,0.6)', borderColor: 'var(--border)' }}
      >
        <div className="mx-auto flex max-w-6xl items-center gap-2 text-[12px]">
          <Link
            href="/"
            className="transition-colors hover:text-[var(--text-primary)]"
            style={{ color: 'var(--text-muted)' }}
          >
            首页
          </Link>
          <span style={{ color: 'var(--text-muted)' }}>/</span>
          <Link
            href="/archive"
            className="transition-colors hover:text-[var(--text-primary)]"
            style={{ color: 'var(--text-muted)' }}
          >
            档案库
          </Link>
          <span style={{ color: 'var(--text-muted)' }}>/</span>
          <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
            {model.name}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
          <div>
            <div
              className="overflow-hidden rounded-2xl border"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              <div
                className="relative flex aspect-square items-center justify-center"
                style={{ background: 'linear-gradient(160deg, #141820 0%, #0d1018 100%)' }}
              >
                {model.thumbnail ? (
                  <Image src={model.thumbnail} alt={model.name} fill sizes="320px" className="object-cover" />
                ) : (
                  <>
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'radial-gradient(ellipse 60% 60% at 50% 70%, rgba(6,182,212,0.08) 0%, transparent 70%)',
                      }}
                    />
                    <svg width="140" height="175" viewBox="0 0 110 140" fill="none" className="opacity-20">
                      <rect x="30" y="8" width="50" height="28" rx="4" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.8" opacity="0.6" />
                      <rect x="22" y="34" width="66" height="52" rx="5" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.8" opacity="0.6" />
                      <rect x="5" y="40" width="18" height="38" rx="4" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.6" opacity="0.5" />
                      <rect x="87" y="40" width="18" height="38" rx="4" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.6" opacity="0.5" />
                      <rect x="26" y="84" width="24" height="48" rx="4" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.6" opacity="0.5" />
                      <rect x="60" y="84" width="24" height="48" rx="4" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.6" opacity="0.5" />
                      <circle cx="55" cy="22" r="10" fill="var(--accent)" opacity="0.1" />
                    </svg>
                  </>
                )}
              </div>
              <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: '1px solid var(--border)' }}>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={13}
                      style={{
                        color: i < ratingStars ? 'var(--star)' : 'var(--text-muted)',
                        fill: i < ratingStars ? 'var(--star)' : 'none',
                      }}
                    />
                  ))}
                  <span className="ml-1 text-[12px] font-semibold text-[var(--text-primary)]">
                    {Number(model.rating || 0).toFixed(1)}
                  </span>
                </div>
                <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {model.ratingCount} 评分
                </span>
              </div>
            </div>

            <div
              className="mt-3 overflow-hidden rounded-xl border"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              {quickFacts.map(({ label, value, accent }, index) => (
                <div
                  key={label}
                  className={`flex items-center justify-between px-4 py-2.5 ${index > 0 ? 'border-t' : ''}`}
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {label}
                  </span>
                  <span
                    className="text-[12px] font-semibold"
                    style={{ color: accent ? 'var(--accent)' : 'var(--text-primary)' }}
                  >
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                  style={{
                    background: 'rgba(6,182,212,0.1)',
                    color: 'var(--accent)',
                    border: '1px solid rgba(6,182,212,0.2)',
                  }}
                >
                  {model.grade}
                </span>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {model.scale}
                </span>
              </div>
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)]">
                {model.name}
              </h1>
              {model.nameEn ? (
                <p className="mt-1 text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                  {model.nameEn}
                </p>
              ) : null}
            </div>

            <div
              className="flex flex-wrap gap-3 rounded-xl border p-4"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              {[
                { icon: Tag, label: model.grade, color: 'var(--accent)' },
                { icon: Package, label: model.scale, color: 'var(--accent2)' },
                {
                  icon: Calendar,
                  label: formatReleaseDate(model.releaseYear, model.releaseMonth),
                  color: 'var(--text-secondary)',
                },
                {
                  icon: TrendingUp,
                  label: `${Number(model.rating || 0).toFixed(1)} / 5.0`,
                  color: 'var(--star)',
                },
              ].map(({ icon: Icon, label, color }) => (
                <span key={`${label}-${color}`} className="inline-flex items-center gap-1.5 text-[13px]">
                  <Icon size={14} style={{ color }} />
                  <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/contribute`}
                className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-[13px] font-semibold"
                style={{
                  background: 'var(--bg-card)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Package size={14} />
                提交新模型
              </Link>
              <Link
                href={`/contribute?mode=update&modelId=${model.id}`}
                className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-[13px] font-semibold"
                style={{
                  background: 'var(--bg-card)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-secondary)',
                }}
              >
                <BookText size={14} />
                补充资料 / 提交修订
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: '品牌', value: model.brand },
                { label: '系列', value: model.series },
                {
                  label: '厂商',
                  value: model.manufacturer?.name ?? '未关联',
                  href: model.manufacturer ? `/manufacturers/${model.manufacturer.id}` : undefined,
                },
              ].map(({ label, value, href }) => (
                <div
                  key={label}
                  className="overflow-hidden rounded-xl border"
                  style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
                >
                  <div
                    className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider"
                    style={{
                      background: 'rgba(255,255,255,0.02)',
                      color: 'var(--text-muted)',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    {label}
                  </div>
                  <div className="px-4 py-3">
                    {href ? (
                      <Link
                        href={href}
                        className="text-[14px] font-semibold hover:underline"
                        style={{ color: 'var(--accent)' }}
                      >
                        {value}
                      </Link>
                    ) : (
                      <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                        {value}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {model.description ? (
              <div
                className="rounded-xl border p-5"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
              >
                <h2
                  className="mb-3 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span
                    className="inline-block h-3.5 w-[3px] rounded-full"
                    style={{ background: 'linear-gradient(to bottom, var(--accent), var(--accent2))' }}
                  />
                  模型简介
                </h2>
                <p className="text-[14px] leading-7" style={{ color: 'var(--text-secondary)' }}>
                  {model.description}
                </p>
              </div>
            ) : null}

            <InfoGrid
              title="发售与价格"
              items={[
                { label: '发售日期', value: formatReleaseDate(model.releaseYear, model.releaseMonth) },
                { label: '发售价', value: model.releasePrice ? formatCurrency(model.releasePrice) : null },
                { label: '产品编号', value: model.productCode },
                { label: '初版日元售价', value: model.originalPriceJPY ? formatCurrency(model.originalPriceJPY) : null },
                { label: '初版人民币售价', value: model.originalPriceCNY ? formatCurrency(model.originalPriceCNY, 'CNY') : null },
                { label: '当前市场价', value: formatMarketRange(model.currentPriceMinCNY, model.currentPriceMaxCNY) },
              ]}
            />

            <InfoGrid
              title="再版信息"
              items={[
                { label: '再版计划', value: model.reprintPlan },
                { label: '再版日期', value: model.reprintDate },
                { label: '再版价格', value: model.reprintPriceJPY ? formatCurrency(model.reprintPriceJPY) : null },
              ]}
            />

            <InfoGrid
              title="产品规格"
              items={[
                { label: '盒装尺寸', value: model.boxDimensions },
                { label: '适用年龄', value: model.ageRating },
                { label: '零件总数', value: model.piecesCount },
                { label: '板件数量', value: model.runnerCount },
                { label: '完成高度', value: model.height },
                { label: '产品重量', value: model.weight },
                { label: '材质', value: model.material },
                { label: '需要电池', value: model.requiresBattery ? '是' : '否' },
              ]}
            />

            <InfoGrid
              title="制作属性"
              items={[
                { label: '涂装难度', value: model.paintDifficulty },
                { label: '改造潜力', value: model.customizationLevel },
                { label: '组装难度', value: model.assemblyDifficulty },
                { label: '发售方式', value: model.distributionType },
                { label: '稀有度', value: model.rarity },
                { label: '标识形式', value: model.markingType },
              ]}
            />

            <ResourceLinks
              instructionManual={model.instructionManual}
              partsListUrl={model.partsListUrl}
              boxArtUrl={model.boxArtUrl}
            />

            {parsedSpecifications.length > 0 || (model.armaments && model.armaments.length > 0) ? (
              <div
                className="rounded-xl border p-5"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
              >
                <h2
                  className="mb-4 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span
                    className="inline-block h-3.5 w-[3px] rounded-full"
                    style={{ background: 'linear-gradient(to bottom, var(--accent), var(--accent2))' }}
                  />
                  武装与配件
                </h2>
                <div className="space-y-3">
                  {(model.armaments || []).map((armament) => (
                    <div
                      key={armament.id}
                      className="rounded-lg border px-4 py-3"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                        {armament.name}
                        {armament.count > 1 ? ` x${armament.count}` : ''}
                      </div>
                      {armament.description ? (
                        <div className="mt-1 text-[12px] text-[var(--text-secondary)]">
                          {armament.description}
                        </div>
                      ) : null}
                    </div>
                  ))}

                  {parsedSpecifications.map((item, index) => (
                    <div
                      key={`${item.name || 'spec'}-${index}`}
                      className="rounded-lg border px-4 py-3"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                        {item.name || `配件 ${index + 1}`}
                        {item.count && item.count > 1 ? ` x${item.count}` : ''}
                      </div>
                      {item.description ? (
                        <div className="mt-1 text-[12px] text-[var(--text-secondary)]">
                          {item.description}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {model.relatedVariants && model.relatedVariants.length > 0 ? (
              <div
                className="rounded-xl border p-5"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
              >
                <h2
                  className="mb-4 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span
                    className="inline-block h-3.5 w-[3px] rounded-full"
                    style={{ background: 'linear-gradient(to bottom, var(--accent), var(--accent2))' }}
                  />
                  关联变体
                </h2>
                <div className="space-y-3">
                  {model.relatedVariants.map((variant) => (
                    <div
                      key={variant.id}
                      className="rounded-lg border px-4 py-3"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                        {variant.name}
                      </div>
                      <div className="mt-1 text-[12px] text-[var(--text-secondary)]">
                        {variant.modelNumber} / {variant.grade} / {variant.scale} / {variant.releaseYear}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {model.manufacturer ? (
              <Link
                href={`/manufacturers/${model.manufacturer.id}`}
                className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-[13px] font-semibold"
                style={{
                  background: 'var(--bg-card)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Factory size={14} />
                查看厂商页面 / {model.manufacturer.name}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
