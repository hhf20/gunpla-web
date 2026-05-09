'use client'

import { useState, useMemo, useCallback, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  Search,
  X,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Bookmark,
  RotateCcw,
  Loader2,
} from 'lucide-react'
import { cn, formatNumber, gradeColor } from '@/lib/utils'
import { FadeIn } from '@/components/ui/FadeIn'
import { StarRating } from '@/components/ui/StarRating'

/* ── Types ── */

interface SearchModel {
  id: string
  name: string
  nameEn?: string | null
  brand: string
  scale: string
  grade: string
  series: string
  releaseYear: number
  thumbnail?: string | null
  rating: number
  ratingCount: number
  manufacturer?: { id: string; name: string; slug: string } | null
}

/* ── Derive filter options ── */

function useFilterOptions(models: SearchModel[]) {
  return useMemo(() => {
    const brandMap = new Map<string, number>()
    const scaleMap = new Map<string, number>()
    const gradeMap = new Map<string, number>()
    const seriesSet = new Set<string>()

    for (const m of models) {
      brandMap.set(m.brand, (brandMap.get(m.brand) ?? 0) + 1)
      scaleMap.set(m.scale, (scaleMap.get(m.scale) ?? 0) + 1)
      gradeMap.set(m.grade, (gradeMap.get(m.grade) ?? 0) + 1)
      seriesSet.add(m.series)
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
      seriesList: [...seriesSet].sort(),
    }
  }, [models])
}

/* ── Search Result Card ── */

function ResultCard({ model, viewMode, query }: {
  model: SearchModel
  viewMode: 'grid' | 'list'
  query: string
}) {
  const highlight = (text: string) => {
    if (!query.trim()) return text
    const q = query.toLowerCase()
    const idx = text.toLowerCase().indexOf(q)
    if (idx === -1) return text
    return (
      <>
        {text.slice(0, idx)}
        <span className="text-[var(--accent)] underline decoration-[var(--accent)]/30 underline-offset-2">
          {text.slice(idx, idx + query.length)}
        </span>
        {text.slice(idx + query.length)}
      </>
    )
  }

  if (viewMode === 'list') {
    return (
      <Link
        href={`/archive/${model.id}`}
        className="flex items-center gap-4 p-4 rounded-xl border border-[var(--border)] hover:border-[var(--border-hover)] transition-all duration-200 group"
        style={{ background: 'var(--bg-card)' }}
      >
        <div
          className="w-24 h-20 rounded-lg shrink-0 flex items-center justify-center overflow-hidden"
          style={{ background: 'var(--bg-card2)' }}
        >
          <svg width="50" height="60" viewBox="0 0 50 60" fill="none" className="opacity-20 group-hover:opacity-30 transition-opacity">
            <rect x="14" y="4" width="22" height="12" rx="2" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.6" opacity="0.5" />
            <rect x="10" y="15" width="30" height="24" rx="3" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.6" opacity="0.5" />
            <rect x="14" y="37" width="10" height="18" rx="2" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.5" opacity="0.4" />
            <rect x="26" y="37" width="10" height="18" rx="2" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.5" opacity="0.4" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={cn('text-[10px] font-bold px-1.5 py-0.5 rounded-full border uppercase tracking-wider', gradeColor(model.grade))}>
              {model.grade}
            </span>
            <span className="text-[11px] text-[var(--accent)]">{model.scale}</span>
            <span className="text-[10px] text-[var(--text-muted)]">{model.brand}</span>
          </div>
          <h3 className="font-bold text-[14px] text-[var(--text-primary)] truncate group-hover:text-[var(--accent)] transition-colors">
            {highlight(model.name)}
          </h3>
          <p className="text-[12px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
            {highlight(model.series)} · {model.releaseYear}
          </p>
        </div>
        <div className="text-right shrink-0">
          <StarRating rating={model.rating} count={model.ratingCount} size="sm" />
        </div>
      </Link>
    )
  }

  return (
    <FadeIn direction="up">
      <div
        className="rounded-2xl border border-[var(--border)] overflow-hidden hover:border-[var(--border-hover)] hover:shadow-[var(--shadow-lg)] hover:-translate-y-1 transition-all duration-300 group relative"
        style={{ background: 'var(--bg-card)' }}
      >
        <div className="absolute top-2.5 right-2.5 z-10 flex gap-1.5">
          <button className="w-7 h-7 rounded-full flex items-center justify-center bg-black/50 hover:bg-black/70 transition-colors">
            <Bookmark size={14} className="text-white/50" />
          </button>
        </div>
        <Link href={`/archive/${model.id}`}>
          <div className="h-44 flex items-center justify-center relative overflow-hidden" style={{ background: 'var(--bg-card2)' }}>
            <svg width="90" height="110" viewBox="0 0 90 110" fill="none" className="opacity-20 group-hover:opacity-30 group-hover:scale-105 transition-all duration-500">
              <rect x="25" y="6" width="40" height="22" rx="3" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.7" opacity="0.5" />
              <rect x="18" y="26" width="54" height="40" rx="4" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.7" opacity="0.5" />
              <rect x="22" y="64" width="18" height="38" rx="3" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.5" opacity="0.4" />
              <rect x="50" y="64" width="18" height="38" rx="3" fill="#1e293b" stroke="var(--accent)" strokeWidth="0.5" opacity="0.4" />
            </svg>
          </div>
        </Link>
        <div className="p-3.5">
          <div className="flex items-center gap-1.5 mb-1.5">
            <span className={cn('text-[10px] font-bold px-1.5 py-0.5 rounded-full border uppercase tracking-wider', gradeColor(model.grade))}>
              {model.grade}
            </span>
            <span className="text-[10px] text-[var(--text-muted)]">{model.scale}</span>
          </div>
          <Link href={`/archive/${model.id}`}>
            <h3 className="font-semibold text-[13px] text-[var(--text-primary)] leading-snug line-clamp-2 mb-1 hover:text-[var(--accent)] transition-colors">
              {highlight(model.name)}
            </h3>
          </Link>
          <div className="text-[11px] text-[var(--text-muted)] mb-2">{model.brand}</div>
          <div className="flex items-center justify-between text-[11px]">
            <StarRating rating={model.rating} count={model.ratingCount} size="sm" />
            <span className="text-[var(--text-muted)] tabular-nums">{model.releaseYear}</span>
          </div>
        </div>
      </div>
    </FadeIn>
  )
}

/* ── Filter Section (collapsible) ── */

function SearchFilterSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-[var(--border)] pb-4 mb-4 last:border-0">
      <button
        className="w-full flex items-center justify-between mb-3"
        onClick={() => setOpen(!open)}
      >
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)]">{title}</span>
        {open ? <ChevronUp size={13} className="text-[var(--text-muted)]" /> : <ChevronDown size={13} className="text-[var(--text-muted)]" />}
      </button>
      {open && children}
    </div>
  )
}

function FilterCheck({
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
    <label className="flex items-center justify-between py-1.5 cursor-pointer group">
      <div className="flex items-center gap-2">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="rounded border-[var(--border)] bg-[var(--bg-input)] accent-[var(--accent)]" />
        <span className="text-[12px] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">{label}</span>
      </div>
      <span className="text-[11px] text-[var(--text-muted)] tabular-nums">{count}</span>
    </label>
  )
}

/* ── Main Search Content ── */

function SearchContent() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get('q') ?? ''
  const initialScale = searchParams.get('scale') ?? ''
  const initialManufacturer = searchParams.get('manufacturer') ?? ''

  const [query, setQuery] = useState(initialQuery)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const [sortBy, setSortBy] = useState<'relevance' | 'rating' | 'year' | 'name'>('relevance')
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initialManufacturer ? [initialManufacturer] : []
  )
  const [selectedScales, setSelectedScales] = useState<string[]>(
    initialScale ? [initialScale] : []
  )
  const [selectedGrades, setSelectedGrades] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)

  // Load models from API for filtering
  const [models, setModels] = useState<SearchModel[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadModels() {
      try {
        const res = await fetch('/api/models?limit=500')
        const data = await res.json()
        setModels(data.models || [])
      } catch (error) {
        console.error('Failed to load models:', error)
      } finally {
        setLoading(false)
      }
    }
    loadModels()
  }, [])

  const { brands, scales, grades } = useFilterOptions(models)

  const toggleFilter = useCallback(
    (arr: string[], setArr: (v: string[]) => void, val: string) => {
      setArr(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val])
    },
    []
  )

  const hasFilters = selectedBrands.length > 0 || selectedScales.length > 0 || selectedGrades.length > 0

  const resetFilters = useCallback(() => {
    setSelectedBrands([])
    setSelectedScales([])
    setSelectedGrades([])
  }, [])

  const results = useMemo(() => {
    let filtered = models

    if (query.trim()) {
      const q = query.toLowerCase()
      filtered = filtered.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.nameEn && m.nameEn.toLowerCase().includes(q)) ||
          m.brand.toLowerCase().includes(q) ||
          m.series.toLowerCase().includes(q)
      )
    }

    if (selectedBrands.length > 0) {
      filtered = filtered.filter((m) => selectedBrands.includes(m.brand))
    }
    if (selectedScales.length > 0) {
      filtered = filtered.filter((m) => selectedScales.includes(m.scale))
    }
    if (selectedGrades.length > 0) {
      filtered = filtered.filter((m) => selectedGrades.includes(m.grade))
    }

    const sorted = [...filtered]
    switch (sortBy) {
      case 'relevance':
        // If searching, prioritize name matches; otherwise sort by year desc
        if (query.trim()) {
          const q = query.toLowerCase()
          sorted.sort((a, b) => {
            const aName = a.name.toLowerCase().includes(q) ? 0 : 1
            const bName = b.name.toLowerCase().includes(q) ? 0 : 1
            if (aName !== bName) return aName - bName
            return b.rating - a.rating
          })
        } else {
          sorted.sort((a, b) => b.releaseYear - a.releaseYear)
        }
        break
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating)
        break
      case 'year':
        sorted.sort((a, b) => b.releaseYear - a.releaseYear)
        break
      case 'name':
        sorted.sort((a, b) => a.name.localeCompare(b.name, 'zh'))
        break
    }

    return sorted
  }, [query, selectedBrands, selectedScales, selectedGrades, sortBy, models])

  const activeFilterTags = [
    ...selectedBrands.map((b) => ({ label: b, remove: () => toggleFilter(selectedBrands, setSelectedBrands, b) })),
    ...selectedScales.map((s) => ({ label: s, remove: () => toggleFilter(selectedScales, setSelectedScales, s) })),
    ...selectedGrades.map((g) => ({ label: g, remove: () => toggleFilter(selectedGrades, setSelectedGrades, g) })),
  ]

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-base)' }}>
        <Loader2 size={40} className="animate-spin text-[var(--accent)]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      {/* ═══ Search Header ═══ */}
      <section className="border-b border-[var(--border)] relative" style={{ background: 'var(--bg-card)' }}>
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 49px,rgba(255,255,255,0.5) 50px),repeating-linear-gradient(90deg,transparent,transparent 49px,rgba(255,255,255,0.5) 50px)',
        }} />
        <div className="relative max-w-3xl mx-auto px-6 py-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)] mb-5">
            <Link href="/" className="hover:text-[var(--text-secondary)] transition-colors">首页</Link>
            <ChevronRight size={12} />
            <span className="text-[var(--text-primary)]">搜索</span>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索模型名称、品牌、系列、标签…"
              className="w-full pl-12 pr-12 py-4 rounded-2xl border-2 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-all duration-300 focus:border-[var(--accent)]/40 focus:shadow-[var(--shadow-accent)]"
              style={{
                background: 'var(--bg-input)',
                borderColor: 'var(--border)',
              }}
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Quick tags */}
          {!query.trim() && (
            <div className="flex items-center gap-2 mt-4 flex-wrap">
              <span className="text-[11px] text-[var(--text-muted)]">热门：</span>
              {['ν 高达', 'MG Ver.Ka', '独角兽', '扎古', 'F-14', '虎式', 'R34'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setQuery(tag)}
                  className="px-3 py-1.5 text-[12px] rounded-full border border-[var(--border)] text-[var(--text-tertiary)] hover:border-[var(--accent)]/30 hover:text-[var(--accent)] hover:bg-[var(--accent)]/5 transition-all duration-200"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══ Results Area ═══ */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex gap-8">
          {/* ── Filter Sidebar ── */}
          <div className={cn(
            'shrink-0 transition-all duration-300',
            showFilters ? 'w-64 block' : 'hidden lg:block lg:w-56'
          )}>
            <div className="sticky top-6">
              <div className="rounded-2xl border border-[var(--border)] p-4" style={{ background: 'var(--bg-card)' }}>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[12px] font-bold text-[var(--text-primary)] uppercase tracking-wider">筛选</span>
                  {hasFilters && (
                    <button onClick={resetFilters} className="text-[11px] text-[var(--accent)] hover:text-[var(--accent-dim)] transition-colors inline-flex items-center gap-1">
                      <RotateCcw size={10} /> 重置
                    </button>
                  )}
                </div>

                <SearchFilterSection title="品牌" defaultOpen={true}>
                  {brands.slice(0, 8).map(({ name, count }) => (
                    <FilterCheck
                      key={name}
                      label={name}
                      count={count}
                      checked={selectedBrands.includes(name)}
                      onChange={() => toggleFilter(selectedBrands, setSelectedBrands, name)}
                    />
                  ))}
                </SearchFilterSection>

                <SearchFilterSection title="比例">
                  {scales.map(({ val, count }) => (
                    <FilterCheck
                      key={val}
                      label={val}
                      count={count}
                      checked={selectedScales.includes(val)}
                      onChange={() => toggleFilter(selectedScales, setSelectedScales, val)}
                    />
                  ))}
                </SearchFilterSection>

                <SearchFilterSection title="等级">
                  {grades.map(({ val, count }) => (
                    <FilterCheck
                      key={val}
                      label={val}
                      count={count}
                      checked={selectedGrades.includes(val)}
                      onChange={() => toggleFilter(selectedGrades, setSelectedGrades, val)}
                    />
                  ))}
                </SearchFilterSection>
              </div>
            </div>
          </div>

          {/* ── Main Results ── */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] border border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] transition-all"
                  style={{ background: 'var(--bg-card)' }}
                >
                  <SlidersHorizontal size={13} /> 筛选
                </button>
                <span className="text-[13px] text-[var(--text-muted)]">
                  {query.trim() ? (
                    <>
                      「<span className="text-[var(--text-primary)] font-semibold">{query}</span>」
                      找到 <span className="text-[var(--text-primary)] font-bold tabular-nums">{formatNumber(results.length)}</span> 个结果
                    </>
                  ) : (
                    <>
                      共 <span className="text-[var(--text-primary)] font-bold tabular-nums">{formatNumber(results.length)}</span> 个模型
                    </>
                  )}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {/* Sort */}
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="appearance-none pl-3 pr-8 py-2 rounded-lg border text-[12px] text-[var(--text-primary)] outline-none cursor-pointer transition-all hover:border-[var(--border-hover)]"
                    style={{ background: 'var(--bg-card)', borderColor: 'var(--border-hover)' }}
                  >
                    <option value="relevance">相关度</option>
                    <option value="rating">评分最高</option>
                    <option value="year">发行年份</option>
                    <option value="name">名称排序</option>
                  </select>
                  <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
                </div>
                {/* View mode */}
                <div className="flex items-center rounded-lg border border-[var(--border)] overflow-hidden">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-2 transition-all duration-200',
                      viewMode === 'grid' ? 'text-[var(--text-primary)] bg-white/[0.08]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                    )}
                  >
                    <LayoutGrid size={15} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-2 transition-all duration-200',
                      viewMode === 'list' ? 'text-[var(--text-primary)] bg-white/[0.08]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                    )}
                  >
                    <List size={15} />
                  </button>
                </div>
              </div>
            </div>

            {/* Active filter tags */}
            {activeFilterTags.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap mb-4">
                {activeFilterTags.map((tag) => (
                  <span
                    key={tag.label}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20 cursor-pointer hover:bg-[var(--accent)]/20 transition-all"
                    onClick={tag.remove}
                  >
                    {tag.label}
                    <X size={10} />
                  </span>
                ))}
                <button onClick={resetFilters} className="text-[11px] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors ml-1">
                  清除全部
                </button>
              </div>
            )}

            {/* Results */}
            {results.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6" style={{ background: 'var(--bg-card2)' }}>
                  <Search size={28} className="text-[var(--text-muted)]" />
                </div>
                <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">没有找到相关模型</h3>
                <p className="text-[13px] text-[var(--text-muted)] mb-6 max-w-sm">
                  试试其他关键词，或清除筛选查看全部模型。
                </p>
                <button
                  onClick={() => { setQuery(''); resetFilters() }}
                  className="px-4 py-2 rounded-xl text-[13px] font-medium text-[var(--accent)] bg-[var(--accent)]/10 border border-[var(--accent)]/25 hover:bg-[var(--accent)]/20 transition-all"
                >
                  清除搜索
                </button>
              </div>
            ) : (
              <div className={cn(
                viewMode === 'grid'
                  ? 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5'
                  : 'flex flex-col gap-3'
              )}>
                {results.map((model) => (
                  <ResultCard key={model.id} model={model} viewMode={viewMode} query={query} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Page with Suspense (for useSearchParams) ── */

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-base)' }}>
          <div className="text-[var(--text-muted)] text-[13px]">加载中…</div>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  )
}
