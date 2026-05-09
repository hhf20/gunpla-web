'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import Link from 'next/link'
import SideNav from '@/components/layout/SideNav'
import {
  Search,
  ChevronDown,
  ChevronRight,
  Star,
  Bookmark,
  MoreHorizontal,
  LayoutGrid,
  List,
  ChevronUp,
  RotateCcw,
  Loader2,
  Plus,
} from 'lucide-react'
import { cn, formatNumber, gradeColor } from '@/lib/utils'
import { FadeIn } from '@/components/ui/FadeIn'
import { StarRating } from '@/components/ui/StarRating'
import type { ViewMode } from '@/types'

interface ApiModel {
  id: string
  archiveNumber: string | null
  name: string
  nameEn: string
  brand: string
  scale: string
  grade: string
  series: string
  releaseYear: number | null
  thumbnail: string | null
  rating: number
  ratingCount: number
  originalPriceJPY?: number | null
  releasePrice?: number | null
  status?: string | null
  manufacturer?: { id: string; name: string; slug: string } | null
}

function formatStatus(status?: string | null) {
  switch (status) {
    case 'released':
      return '已发售'
    case 'announced':
      return '已公布'
    case 'discontinued':
      return '已停产'
    case 'pending':
      return '待发布'
    default:
      return '状态未知'
  }
}

function FilterSection({
  title,
  children,
  count,
}: {
  title: string
  children: React.ReactNode
  count?: number
}) {
  const [open, setOpen] = useState(true)

  return (
    <div className="mb-4 border-b border-[var(--border)] pb-4">
      <button
        className="group mb-3 flex w-full items-center justify-between"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
            {title}
          </span>
          {count !== undefined && count > 0 ? (
            <span className="rounded-full bg-[var(--accent)]/10 px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
              {count}
            </span>
          ) : null}
        </div>
        {open ? (
          <ChevronUp size={14} className="text-[var(--text-muted)]" />
        ) : (
          <ChevronDown size={14} className="text-[var(--text-muted)]" />
        )}
      </button>
      {open ? children : null}
    </div>
  )
}

function CheckboxItem({
  label,
  count,
  checked,
  onChange,
}: {
  label: string
  count: number
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="group flex cursor-pointer items-center justify-between py-1.5">
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="rounded border-[var(--border)] bg-[var(--bg-input)] accent-[var(--accent)]"
        />
        <span className="text-[12px] text-[var(--text-secondary)] transition-colors group-hover:text-[var(--text-primary)]">
          {label}
        </span>
      </div>
      <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
        {formatNumber(count)}
      </span>
    </label>
  )
}

function ModelGridCard({ model, index }: { model: ApiModel; index: number }) {
  const [starred, setStarred] = useState(false)

  return (
    <FadeIn delay={index * 40} direction="up">
      <div
        className="group relative overflow-hidden rounded-2xl border border-[var(--border)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-hover)] hover:shadow-[var(--shadow-lg)]"
        style={{ background: 'var(--bg-card)' }}
      >
        <div className="absolute left-2.5 top-2.5 z-10 flex gap-1.5">
          <button
            onClick={(e) => {
              e.preventDefault()
              setStarred(!starred)
            }}
            className="flex h-7 w-7 items-center justify-center rounded-full transition-all duration-200 active:scale-90"
            style={{
              background: starred ? 'rgba(250,204,21,0.15)' : 'rgba(0,0,0,0.5)',
            }}
          >
            <Star
              size={14}
              className={
                starred ? 'fill-[var(--star)] text-[var(--star)]' : 'text-white/50'
              }
            />
          </button>
        </div>

        <button className="absolute right-2.5 top-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 transition-colors duration-200 hover:bg-black/70 active:scale-90">
          <Bookmark size={14} className="text-white/50" />
        </button>

        <Link href={`/archive/${model.id}`}>
          <div
            className="relative flex h-52 items-center justify-center overflow-hidden"
            style={{ background: 'var(--bg-card2)' }}
          >
            <svg
              width="110"
              height="140"
              viewBox="0 0 110 140"
              fill="none"
              className="opacity-25 transition-all duration-500 group-hover:scale-105 group-hover:opacity-35"
            >
              <rect x="30" y="8" width="50" height="28" rx="4" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.8" opacity="0.5" />
              <rect x="22" y="34" width="66" height="52" rx="5" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.8" opacity="0.5" />
              <rect x="5" y="40" width="18" height="38" rx="4" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.6" opacity="0.4" />
              <rect x="87" y="40" width="18" height="38" rx="4" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.6" opacity="0.4" />
              <rect x="26" y="84" width="24" height="48" rx="4" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.6" opacity="0.4" />
              <rect x="60" y="84" width="24" height="48" rx="4" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.6" opacity="0.4" />
              <circle cx="55" cy="22" r="10" fill="var(--accent)" opacity="0.1" />
            </svg>
          </div>
        </Link>

        <div className="p-3.5">
          <div className="mb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  'rounded-full border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-colors duration-200',
                  gradeColor(model.grade)
                )}
              >
                {model.grade}
              </span>
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                {model.archiveNumber?.replace('ARCN-', '')}
              </span>
            </div>
            <button className="text-[var(--text-muted)] transition-colors duration-200 hover:text-[var(--text-secondary)]">
              <MoreHorizontal size={14} />
            </button>
          </div>

          <Link href={`/archive/${model.id}`}>
            <h3 className="mb-1 line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--text-primary)] transition-colors duration-200 hover:text-[var(--accent)]">
              {model.name}
            </h3>
          </Link>
          <div className="mb-2.5 text-[11px] text-[var(--text-muted)]">{model.brand}</div>

          <div className="flex items-center justify-between text-[11px]">
            <StarRating rating={model.rating} count={model.ratingCount} size="sm" />
            <span className="tabular-nums text-[var(--text-muted)]">{model.releaseYear}</span>
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border)] pt-2.5">
            <span className="rounded-full border border-[var(--success)]/20 bg-[var(--success)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--success)]">
              {formatStatus(model.status)}
            </span>
          </div>
        </div>
      </div>
    </FadeIn>
  )
}

function ActiveFilterTag({
  label,
  onRemove,
}: {
  label: string
  onRemove: () => void
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hover)] bg-[var(--bg-card2)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-secondary)] transition-all duration-200 hover:border-[var(--border-active)]">
      {label}
      <button
        onClick={onRemove}
        className="ml-0.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
      >
        ×
      </button>
    </span>
  )
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
      <div
        className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl"
        style={{ background: 'var(--bg-card2)' }}
      >
        <Search size={28} className="text-[var(--text-muted)]" />
      </div>
      <h3 className="mb-2 text-lg font-bold text-[var(--text-primary)]">没有找到匹配的模型</h3>
      <p className="mb-6 max-w-sm text-[13px] text-[var(--text-muted)]">
        试试调整筛选条件，或者清除全部条件后查看完整档案列表。
      </p>
      <button
        onClick={onReset}
        className="inline-flex items-center gap-2 rounded-xl border border-[var(--accent)]/25 bg-[var(--accent)]/10 px-4 py-2 text-[13px] font-medium text-[var(--accent)] transition-all duration-200 hover:bg-[var(--accent)]/20"
      >
        <RotateCcw size={14} />
        重置全部筛选
      </button>
    </div>
  )
}

const PAGE_SIZE = 40

export default function ArchivePage() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [selectedBrands, setSelectedBrands] = useState<string[]>([])
  const [selectedScales, setSelectedScales] = useState<string[]>([])
  const [selectedGrades, setSelectedGrades] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<string>('createdAt')
  const [searchText, setSearchText] = useState('')
  const [brandSearch, setBrandSearch] = useState('')
  const [showAllBrands, setShowAllBrands] = useState(false)
  const [showAllScales, setShowAllScales] = useState(false)

  const [models, setModels] = useState<ApiModel[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  const [allModels, setAllModels] = useState<ApiModel[]>([])

  useEffect(() => {
    async function loadFilterOptions() {
      try {
        const res = await fetch('/api/models?limit=200')
        const data = await res.json()
        setAllModels(data.models || [])
      } catch {
        setAllModels([])
      }
    }

    void loadFilterOptions()
  }, [])

  const filterOptions = useMemo(() => {
    const brandMap = new Map<string, number>()
    const scaleMap = new Map<string, number>()
    const gradeMap = new Map<string, number>()

    for (const model of allModels) {
      brandMap.set(model.brand, (brandMap.get(model.brand) ?? 0) + 1)
      scaleMap.set(model.scale, (scaleMap.get(model.scale) ?? 0) + 1)
      gradeMap.set(model.grade, (gradeMap.get(model.grade) ?? 0) + 1)
    }

    return {
      brands: [...brandMap.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
      scales: [...scaleMap.entries()]
        .map(([val, count]) => ({ val, count }))
        .sort((a, b) => a.val.localeCompare(b.val)),
      grades: [...gradeMap.entries()]
        .map(([val, count]) => ({ val, count }))
        .sort((a, b) => b.count - a.count),
    }
  }, [allModels])

  const buildQuery = useCallback(
    (pg: number) => {
      const params = new URLSearchParams()
      params.set('page', String(pg))
      params.set('limit', String(PAGE_SIZE))
      params.set(
        'sortBy',
        sortBy === 'releaseYear' || sortBy === 'newest'
          ? 'releaseYear'
          : sortBy === 'rating'
            ? 'rating'
            : sortBy === 'name'
              ? 'name'
              : 'createdAt'
      )
      params.set('sortOrder', 'desc')

      if (searchText.trim()) params.set('search', searchText.trim())
      if (selectedBrands.length === 1) params.set('brand', selectedBrands[0])
      if (selectedScales.length === 1) params.set('scale', selectedScales[0])
      if (selectedGrades.length === 1) params.set('grade', selectedGrades[0])

      return params.toString()
    },
    [sortBy, searchText, selectedBrands, selectedScales, selectedGrades]
  )

  useEffect(() => {
    let cancelled = false

    async function fetchModels() {
      setLoading(true)
      try {
        const query = buildQuery(1)
        const res = await fetch(`/api/models?${query}`)
        const data = await res.json()

        if (!cancelled) {
          setModels(data.models || [])
          setTotal(data.pagination?.total || 0)
          setPage(1)
        }
      } catch (error) {
        console.error(error)
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void fetchModels()

    return () => {
      cancelled = true
    }
  }, [buildQuery])

  const loadMore = useCallback(async () => {
    if (loadingMore) return
    setLoadingMore(true)

    try {
      const nextPage = page + 1
      const query = buildQuery(nextPage)
      const res = await fetch(`/api/models?${query}`)
      const data = await res.json()
      setModels((prev) => [...prev, ...(data.models || [])])
      setPage(nextPage)
    } catch (error) {
      console.error(error)
    } finally {
      setLoadingMore(false)
    }
  }, [buildQuery, loadingMore, page])

  const displayModels = useMemo(() => {
    let filtered = models

    if (selectedBrands.length > 1) {
      filtered = filtered.filter((model) => selectedBrands.includes(model.brand))
    }
    if (selectedScales.length > 1) {
      filtered = filtered.filter((model) => selectedScales.includes(model.scale))
    }
    if (selectedGrades.length > 1) {
      filtered = filtered.filter((model) => selectedGrades.includes(model.grade))
    }

    return filtered
  }, [models, selectedBrands, selectedScales, selectedGrades])

  const toggleFilter = useCallback(
    (arr: string[], setArr: (v: string[]) => void, val: string) => {
      setArr(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val])
    },
    []
  )

  const resetAll = useCallback(() => {
    setSelectedBrands([])
    setSelectedScales([])
    setSelectedGrades([])
    setSearchText('')
    setBrandSearch('')
    setSortBy('createdAt')
  }, [])

  const hasActiveFilters =
    selectedBrands.length > 0 ||
    selectedScales.length > 0 ||
    selectedGrades.length > 0 ||
    searchText.trim() !== ''

  const activeFilters = [
    ...selectedBrands.map((brand) => ({
      label: `品牌: ${brand}`,
      remove: () => toggleFilter(selectedBrands, setSelectedBrands, brand),
    })),
    ...selectedScales.map((scale) => ({
      label: `比例: ${scale}`,
      remove: () => toggleFilter(selectedScales, setSelectedScales, scale),
    })),
    ...selectedGrades.map((grade) => ({
      label: `等级: ${grade}`,
      remove: () => toggleFilter(selectedGrades, setSelectedGrades, grade),
    })),
    ...(searchText.trim()
      ? [{ label: `搜索: ${searchText}`, remove: () => setSearchText('') }]
      : []),
  ]

  const filteredBrands = brandSearch.trim()
    ? filterOptions.brands.filter((item) =>
        item.name.toLowerCase().includes(brandSearch.toLowerCase())
      )
    : filterOptions.brands

  const visibleBrands = showAllBrands ? filteredBrands : filteredBrands.slice(0, 6)
  const visibleScales = showAllScales
    ? filterOptions.scales
    : filterOptions.scales.slice(0, 5)

  const hasMore = models.length < total

  return (
    <div className="flex" style={{ minHeight: 'calc(100vh - 52px)' }}>
      <SideNav />

      <aside
        className="w-[280px] shrink-0 overflow-y-auto border-r border-[var(--border)] p-5"
        style={{ background: 'var(--bg-card)' }}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
            筛选
          </h2>
          {hasActiveFilters ? (
            <button
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent)] transition-colors duration-200 hover:text-[var(--accent-dim)]"
            >
              <RotateCcw size={11} />
              重置全部
            </button>
          ) : null}
        </div>

        <div className="relative mb-5">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="搜索模型名称、系列或档案号"
            className="w-full rounded-lg border py-2.5 pl-9 pr-3 text-[12px] text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-muted)] hover:border-[var(--border-hover)] focus:border-[var(--accent)]"
            style={{
              background: 'var(--bg-input)',
              borderColor: searchText ? 'var(--accent)' : 'var(--border)',
            }}
          />
          {searchText ? (
            <button
              onClick={() => setSearchText('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
            >
              ×
            </button>
          ) : null}
        </div>

        <FilterSection title="品牌" count={selectedBrands.length}>
          <div className="relative mb-2.5">
            <Search
              size={12}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="text"
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              placeholder="搜索品牌"
              className="w-full rounded-lg border py-2 pl-7 pr-3 text-[12px] text-[var(--text-primary)] outline-none transition-all duration-200 placeholder:text-[var(--text-muted)] hover:border-[var(--border-hover)] focus:border-[var(--accent)]"
              style={{
                background: 'var(--bg-input)',
                borderColor: 'var(--border)',
              }}
            />
          </div>
          {visibleBrands.map(({ name, count }) => (
            <CheckboxItem
              key={name}
              label={name}
              count={count}
              checked={selectedBrands.includes(name)}
              onChange={() => toggleFilter(selectedBrands, setSelectedBrands, name)}
            />
          ))}
          {filteredBrands.length > 6 ? (
            <button
              onClick={() => setShowAllBrands(!showAllBrands)}
              className="mt-1 text-[11px] text-[var(--accent)] transition-colors hover:text-[var(--accent-dim)]"
            >
              {showAllBrands ? '收起' : `显示更多 (${filteredBrands.length - 6})`}
            </button>
          ) : null}
        </FilterSection>

        <FilterSection title="比例" count={selectedScales.length}>
          {visibleScales.map(({ val, count }) => (
            <CheckboxItem
              key={val}
              label={val}
              count={count}
              checked={selectedScales.includes(val)}
              onChange={() => toggleFilter(selectedScales, setSelectedScales, val)}
            />
          ))}
          {filterOptions.scales.length > 5 ? (
            <button
              onClick={() => setShowAllScales(!showAllScales)}
              className="mt-1 text-[11px] text-[var(--accent)] transition-colors hover:text-[var(--accent-dim)]"
            >
              {showAllScales ? '收起' : `显示更多 (${filterOptions.scales.length - 5})`}
            </button>
          ) : null}
        </FilterSection>

        <FilterSection title="等级" count={selectedGrades.length}>
          {filterOptions.grades.map(({ val, count }) => (
            <CheckboxItem
              key={val}
              label={val}
              count={count}
              checked={selectedGrades.includes(val)}
              onChange={() => toggleFilter(selectedGrades, setSelectedGrades, val)}
            />
          ))}
        </FilterSection>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-[var(--border)] px-6 py-3 text-[12px] text-[var(--text-muted)]">
          <Link href="/" className="transition-colors hover:text-[var(--text-secondary)]">
            首页
          </Link>
          <ChevronRight size={12} />
          <Link
            href="/archive"
            className="transition-colors hover:text-[var(--text-secondary)]"
          >
            档案库
          </Link>
          <ChevronRight size={12} />
          <span className="font-semibold text-[var(--text-primary)]">
            {hasActiveFilters ? '搜索结果' : '全部模型'}
          </span>
        </div>

        <div className="flex flex-col gap-4 border-b border-[var(--border)] px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            {loading ? (
              <span className="flex items-center gap-2 text-[14px] text-[var(--text-muted)]">
                <Loader2 size={14} className="animate-spin" /> 加载中...
              </span>
            ) : (
              <>
                <span className="text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                  {formatNumber(displayModels.length)}
                </span>
                <span className="ml-2 text-[14px] uppercase tracking-wider text-[var(--text-muted)]">
                  条模型
                </span>
                {total > models.length ? (
                  <span className="ml-3 text-[12px] text-[var(--text-muted)]">
                    (共 {formatNumber(total)} 条)
                  </span>
                ) : null}
              </>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/contribute"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/25 bg-[var(--accent)]/10 px-4 py-2 text-[13px] font-medium text-[var(--accent)] transition-all duration-200 hover:bg-[var(--accent)]/20"
            >
              <Plus size={14} />
              新增模型
            </Link>
            <div className="flex items-center overflow-hidden rounded-lg border border-[var(--border)]">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 transition-all duration-200',
                  viewMode === 'grid'
                    ? 'bg-white/[0.08] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                )}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 transition-all duration-200',
                  viewMode === 'list'
                    ? 'bg-white/[0.08] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                )}
              >
                <List size={16} />
              </button>
            </div>

            <div className="flex items-center gap-2 text-[13px]">
              <span className="text-[var(--text-muted)]">排序</span>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="cursor-pointer appearance-none rounded-lg border py-2 pl-3 pr-8 text-[13px] text-[var(--text-primary)] outline-none transition-all duration-200 hover:border-[var(--border-hover)]"
                  style={{
                    background: 'var(--bg-card)',
                    borderColor: 'var(--border-hover)',
                  }}
                >
                  <option value="releaseYear">发行年份（新到旧）</option>
                  <option value="rating">评分最高</option>
                  <option value="name">名称排序</option>
                  <option value="createdAt">最新入库</option>
                </select>
                <ChevronDown
                  size={12}
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                />
              </div>
            </div>
          </div>
        </div>

        {activeFilters.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] px-6 py-3">
            {activeFilters.map(({ label, remove }) => (
              <ActiveFilterTag key={label} label={label} onRemove={remove} />
            ))}
            <button
              onClick={resetAll}
              className="ml-1 text-[12px] font-medium text-[var(--accent)] transition-colors hover:text-[var(--accent-dim)]"
            >
              清除全部
            </button>
          </div>
        ) : null}

        {loading ? (
          <div className="flex-1 p-6">
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 20 }).map((_, index) => (
                <div
                  key={index}
                  className="h-72 animate-pulse rounded-2xl border border-[var(--border)]"
                  style={{ background: 'var(--bg-card)' }}
                />
              ))}
            </div>
          </div>
        ) : displayModels.length === 0 ? (
          <EmptyState onReset={resetAll} />
        ) : (
          <div className="flex-1 overflow-y-auto p-6">
            <div
              className={cn(
                viewMode === 'grid'
                  ? 'grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
                  : 'flex flex-col gap-3'
              )}
            >
              {displayModels.map((model, index) =>
                viewMode === 'grid' ? (
                  <ModelGridCard key={model.id} model={model} index={index} />
                ) : (
                  <Link
                    href={`/archive/${model.id}`}
                    key={model.id}
                    className="flex items-center gap-4 rounded-xl border border-[var(--border)] p-4 transition-all duration-200 hover:border-[var(--border-hover)]"
                    style={{ background: 'var(--bg-card)' }}
                  >
                    <div
                      className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg"
                      style={{ background: 'var(--bg-card2)' }}
                    >
                      <svg width="40" height="50" viewBox="0 0 40 50" fill="none" className="opacity-25">
                        <rect x="10" y="2" width="20" height="10" rx="2" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.8" opacity="0.5" />
                        <rect x="6" y="11" width="28" height="22" rx="3" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.8" opacity="0.5" />
                        <rect x="8" y="31" width="10" height="16" rx="2" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.6" opacity="0.4" />
                        <rect x="22" y="31" width="10" height="16" rx="2" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.6" opacity="0.4" />
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <span
                          className={cn(
                            'rounded-full border px-1.5 py-0.5 text-[10px] font-bold uppercase',
                            gradeColor(model.grade)
                          )}
                        >
                          {model.grade}
                        </span>
                        <span className="text-[11px] text-[var(--accent)]">{model.scale}</span>
                        <span className="text-[10px] text-[var(--text-muted)]">
                          {model.archiveNumber}
                        </span>
                      </div>
                      <div className="truncate text-[14px] font-bold text-[var(--text-primary)]">
                        {model.name}
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)]">
                        {model.brand} / {model.series}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <StarRating rating={model.rating} count={model.ratingCount} size="sm" />
                      <div className="mt-0.5 text-[11px] tabular-nums text-[var(--text-muted)]">
                        {model.releaseYear}
                      </div>
                      {model.originalPriceJPY ? (
                        <div className="mt-0.5 text-[11px] tabular-nums text-[var(--text-secondary)]">
                          JPY {formatNumber(model.originalPriceJPY)}
                        </div>
                      ) : null}
                    </div>
                  </Link>
                )
              )}
            </div>

            {hasMore ? (
              <div className="mt-8 text-center">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-5 py-2.5 text-[13px] text-[var(--text-tertiary)] transition-all duration-200 hover:border-[var(--border-hover)] hover:text-[var(--text-secondary)] disabled:opacity-50"
                >
                  {loadingMore ? <Loader2 size={14} className="animate-spin" /> : null}
                  {loadingMore
                    ? '加载中...'
                    : `加载更多（还有 ${Math.max(total - models.length, 0)} 条）`}
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
