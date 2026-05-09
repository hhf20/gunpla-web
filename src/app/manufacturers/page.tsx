'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Search, MapPin, Package, TrendingUp, Star } from 'lucide-react'
import { formatNumber } from '@/lib/utils'

interface Manufacturer {
  id: string
  slug: string
  name: string
  nameEn: string
  country: string
  logo: string | null
  kitCount: number
  foundedYear?: number
  description?: string
  website?: string
}

const sortOptions = [
  { value: 'kits', label: '套件数量' },
  { value: 'name', label: '名称排序' },
]

function ManufacturerCard({ mfr }: { mfr: Manufacturer }) {
  return (
    <Link
      href={`/manufacturers/${mfr.id}`}
      className="group relative overflow-hidden rounded-xl border p-5 transition-all duration-300 hover:-translate-y-1"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLAnchorElement
        el.style.borderColor = 'var(--border-hover)'
        el.style.boxShadow = 'var(--shadow-lg), 0 0 0 1px rgba(255,255,255,0.04)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLAnchorElement
        el.style.borderColor = 'var(--border)'
        el.style.boxShadow = 'none'
      }}
    >
      {/* 悬停光晕 */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% 100%, rgba(139,92,246,0.06) 0%, transparent 70%)',
        }}
      />

      <div className="relative flex items-start justify-between mb-4">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-xl text-sm font-extrabold transition-colors duration-200"
          style={{
            background: 'linear-gradient(135deg, rgba(6,182,212,0.12) 0%, rgba(139,92,246,0.12) 100%)',
            border: '1.5px solid rgba(255,255,255,0.08)',
            color: 'var(--text-secondary)',
          }}
        >
          {mfr.nameEn.slice(0, 2).toUpperCase()}
        </div>
        <div
          className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
          style={{
            background: 'rgba(250,204,21,0.08)',
            color: 'var(--gold)',
            border: '1px solid rgba(250,204,21,0.15)',
          }}
        >
          <Star size={10} fill="currentColor" />
          <span style={{ color: 'var(--text-muted)' }}>—</span>
        </div>
      </div>

      <h3
        className="relative mb-1 text-[15px] font-bold transition-colors duration-200 group-hover:text-[var(--accent2)]"
        style={{ color: 'var(--text-primary)' }}
      >
        {mfr.name}
      </h3>
      <p className="relative mb-1 text-[12px]" style={{ color: 'var(--text-muted)' }}>{mfr.nameEn}</p>

      {mfr.description && (
        <p className="relative mb-4 line-clamp-2 text-[12px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {mfr.description}
        </p>
      )}

      <div
        className="relative mt-auto grid grid-cols-2 gap-2 border-t pt-3"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="text-center">
          <div
            className="text-[14px] font-bold tabular-nums"
            style={{ color: 'var(--text-primary)' }}
          >
            {formatNumber(mfr.kitCount)}
          </div>
          <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>套件</div>
        </div>
        <div className="text-center">
          <div
            className="text-[14px] font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            {mfr.country}
          </div>
          <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>产地</div>
        </div>
      </div>
    </Link>
  )
}

export default function ManufacturersPage() {
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCountry, setSelectedCountry] = useState('全部')
  const [sortBy, setSortBy] = useState('kits')

  useEffect(() => {
    async function fetchManufacturers() {
      try {
        const res = await fetch('/api/manufacturers?limit=100')
        const data = await res.json()
        setManufacturers(data.manufacturers || [])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchManufacturers()
  }, [])

  const countries = ['全部', ...Array.from(new Set(manufacturers.map(m => m.country))).sort()]

  const filteredManufacturers = manufacturers
    .filter(m => {
      if (selectedCountry !== '全部' && m.country !== selectedCountry) return false
      if (searchQuery && !m.name.includes(searchQuery) && !m.nameEn.toLowerCase().includes(searchQuery.toLowerCase())) return false
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'kits') return b.kitCount - a.kitCount
      if (sortBy === 'name') return a.nameEn.localeCompare(b.nameEn)
      return 0
    })

  const stats = {
    total: manufacturers.length,
    totalKits: manufacturers.reduce((sum, m) => sum + m.kitCount, 0),
    countries: new Set(manufacturers.map(m => m.country)).size,
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      {/* ─── Header ─── */}
      <section
        className="border-b"
        style={{ background: 'rgba(9,9,11,0.5)', borderColor: 'var(--border)' }}
      >
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="mb-8 max-w-2xl">
            <div
              className="mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]"
              style={{
                color: 'var(--accent2)',
                borderColor: 'rgba(139,92,246,0.25)',
                background: 'rgba(139,92,246,0.06)',
              }}
            >
              Manufacturer Index
            </div>
            <h1 className="mb-2 text-[28px] font-extrabold tracking-tight text-[var(--text-primary)]">制造商</h1>
            <p className="text-[14px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              浏览全球模型制造商，了解品牌历史、产品线和最新动态
            </p>
          </div>

          {/* Stats */}
          <div className="mb-8 grid grid-cols-3 gap-3">
            {[
              { label: '制造商', value: stats.total, icon: Package, color: 'var(--accent2)' },
              { label: '总套件数', value: formatNumber(stats.totalKits), icon: TrendingUp, color: 'var(--accent)' },
              { label: '覆盖国家', value: stats.countries, icon: MapPin, color: 'var(--gold)' },
            ].map(stat => (
              <div
                key={stat.label}
                className="flex items-center gap-4 rounded-xl border p-4"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)' }}
                >
                  <stat.icon size={18} style={{ color: stat.color }} />
                </div>
                <div>
                  <div className="text-[20px] font-extrabold tabular-nums text-[var(--text-primary)]">{stat.value}</div>
                  <div className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col gap-3 md:flex-row">
            <div
              className="relative flex-1 max-w-md overflow-hidden rounded-xl border transition-all duration-200"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
              onFocusCapture={e => {
                const el = e.currentTarget as HTMLDivElement
                el.style.borderColor = 'rgba(6,182,212,0.4)'
                el.style.boxShadow = '0 0 0 3px rgba(6,182,212,0.08)'
              }}
              onBlurCapture={e => {
                const el = e.currentTarget as HTMLDivElement
                el.style.borderColor = 'var(--border)'
                el.style.boxShadow = 'none'
              }}
            >
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索制造商..."
                className="w-full bg-transparent py-2.5 pl-10 pr-4 text-[14px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="rounded-xl border px-3 py-2.5 text-[13px] outline-none transition-colors duration-200 cursor-pointer"
                style={{
                  background: 'var(--bg-card)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-secondary)',
                }}
              >
                {countries.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border px-3 py-2.5 text-[13px] outline-none transition-colors duration-200 cursor-pointer"
                style={{
                  background: 'var(--bg-card)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-secondary)',
                }}
              >
                {sortOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Grid ─── */}
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-5 flex items-center justify-between">
          <span className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
            共{' '}
            <span className="font-bold text-[var(--text-primary)]">{filteredManufacturers.length}</span>{' '}
            家制造商
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-52 animate-pulse rounded-xl border"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredManufacturers.map(mfr => (
              <ManufacturerCard key={mfr.id} mfr={mfr} />
            ))}
          </div>
        )}

        {!loading && filteredManufacturers.length === 0 && (
          <div className="py-24 text-center">
            <div
              className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <Package size={28} style={{ color: 'var(--text-muted)' }} />
            </div>
            <h3 className="mb-2 text-[16px] font-semibold text-[var(--text-secondary)]">未找到相关制造商</h3>
            <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>尝试使用不同的关键词或筛选条件</p>
          </div>
        )}
      </div>
    </div>
  )
}
