import Link from 'next/link'
import { ArrowRight, Search, Star } from 'lucide-react'

import { prisma } from '@/lib/prisma'
import { formatNumber } from '@/lib/utils'

interface HomeModel {
  id: string
  archiveNumber?: string | null
  name: string
  brand: string
  scale: string
  grade: string
  series: string
  releaseYear: number
  rating: number
  ratingCount: number
}

interface Manufacturer {
  id: string
  name: string
  nameEn?: string | null
  kitCount: number
}

interface RankingUser {
  id: string
  username: string
  totalScore: number
  score: number
  level?: {
    name: string
  } | null
}

interface StatsPayload {
  kitCount: number
  manufacturerCount: number
  contributorCount: number
  imageCount: number
}

function isRealModel(model: { name: string; archiveNumber?: string | null }) {
  const name = model.name.toLowerCase()
  const archiveNumber = model.archiveNumber?.toLowerCase() || ''
  return !name.includes('test') && !archiveNumber.includes('test')
}

async function getHomeData() {
  const [
    featuredRaw,
    latestRaw,
    manufacturers,
    contributors,
    kitCount,
    manufacturerCount,
    contributorCount,
    imageCount,
  ] = await Promise.all([
    prisma.model.findMany({
      where: { isFeatured: true, reviewStatus: 'approved' },
      take: 12,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        archiveNumber: true,
        name: true,
        brand: true,
        scale: true,
        grade: true,
        series: true,
        releaseYear: true,
        rating: true,
        ratingCount: true,
      },
    }),
    prisma.model.findMany({
      where: { reviewStatus: 'approved' },
      take: 12,
      orderBy: { releaseYear: 'desc' },
      select: {
        id: true,
        archiveNumber: true,
        name: true,
        brand: true,
        scale: true,
        grade: true,
        series: true,
        releaseYear: true,
        rating: true,
        ratingCount: true,
      },
    }),
    prisma.manufacturer.findMany({
      take: 9,
      orderBy: { kitCount: 'desc' },
      select: {
        id: true,
        name: true,
        nameEn: true,
        kitCount: true,
      },
    }),
    prisma.user.findMany({
      where: { isActive: true },
      take: 5,
      orderBy: { totalScore: 'desc' },
      select: {
        id: true,
        username: true,
        totalScore: true,
        score: true,
        level: {
          select: {
            name: true,
          },
        },
      },
    }),
    prisma.model.count({ where: { reviewStatus: 'approved' } }),
    prisma.manufacturer.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.model.count({ where: { reviewStatus: 'approved', NOT: { images: null } } }),
  ])

  const featuredModels = featuredRaw.filter(isRealModel).slice(0, 5) as HomeModel[]
  const latestModels = latestRaw.filter(isRealModel).slice(0, 5) as HomeModel[]

  return {
    featuredModels,
    latestModels,
    manufacturers: manufacturers as Manufacturer[],
    contributors: contributors as RankingUser[],
    stats: {
      kitCount,
      manufacturerCount,
      contributorCount,
      imageCount,
    } satisfies StatsPayload,
  }
}

function HeroStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="group">
      <div
        className="text-2xl font-extrabold tabular-nums transition-colors duration-200 group-hover:text-[var(--accent)]"
        style={{ color: 'var(--accent2)' }}
      >
        {value}
      </div>
      <div className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
        {label}
      </div>
    </div>
  )
}

function SectionTitle({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span
          className="inline-block h-3.5 w-[3px] rounded-full"
          style={{ background: 'linear-gradient(to bottom, var(--accent), var(--accent2))' }}
        />
        <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-[var(--text-secondary)]">
          {title}
        </span>
      </div>
      {href ? (
        <Link
          href={href}
          className="flex items-center gap-1 text-[12px] text-[var(--text-muted)] transition-colors hover:text-[var(--accent2)]"
        >
          查看全部
          <ArrowRight size={11} />
        </Link>
      ) : null}
    </div>
  )
}

function RatingRow({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1.5 text-[12px]">
      <span className="flex items-center gap-0.5" style={{ color: 'var(--star)' }}>
        <Star size={11} fill="currentColor" />
        <span className="font-semibold text-[var(--text-primary)]">{rating.toFixed(1)}</span>
      </span>
      <span className="text-[var(--text-muted)]">/</span>
      <span className="text-[var(--text-muted)]">{count} 评分</span>
    </div>
  )
}

function FeaturedMainCard({ model }: { model: HomeModel }) {
  return (
    <Link
      href={`/archive/${model.id}`}
      className="group overflow-hidden rounded-xl border transition-all duration-300 hover:-translate-y-1"
      style={{
        background: 'var(--bg-card)',
        borderColor: 'var(--border)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <div
        className="relative flex h-64 items-center justify-center overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #141820 0%, #0d1018 60%, #0a0c12 100%)' }}
      >
        <div
          className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(ellipse 60% 60% at 50% 100%, rgba(6,182,212,0.12) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute left-0 top-0 rounded-br-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-black"
          style={{ background: 'linear-gradient(90deg, var(--gold), #f8b500)' }}
        >
          精选推荐
        </div>
        <div
          className="absolute bottom-0 left-0 right-0 h-16"
          style={{ background: 'linear-gradient(to top, var(--bg-card), transparent)' }}
        />
      </div>
      <div className="p-5">
        <div className="mb-2 flex items-center gap-2">
          <span
            className="text-[11px] font-bold uppercase tracking-[0.08em]"
            style={{ color: 'var(--accent)' }}
          >
            {model.scale}
          </span>
          <span className="h-1 w-1 rounded-full bg-[var(--border-hover)]" />
          <span className="text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            {model.brand}
          </span>
        </div>
        <h3 className="mb-1 text-xl font-extrabold leading-tight text-[var(--text-primary)] transition-colors group-hover:text-white">
          {model.name}
        </h3>
        <div className="mb-3 text-[12px] text-[var(--text-muted)]">
          {model.grade} / {model.series}
        </div>
        <div className="mb-4 flex flex-wrap gap-1.5">
          <span
            className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em]"
            style={{
              background: 'var(--accent2-subtle)',
              color: 'var(--accent2)',
              border: '1px solid rgba(139,92,246,0.2)',
            }}
          >
            精选
          </span>
          <span
            className="rounded-full px-2.5 py-0.5 text-[10px] font-mono"
            style={{
              background: 'rgba(255,255,255,0.05)',
              color: 'var(--text-muted)',
              border: '1px solid var(--border)',
            }}
          >
            {model.releaseYear}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <RatingRow rating={model.rating} count={model.ratingCount} />
          <span
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition-all duration-200 group-hover:border-[var(--accent2)] group-hover:text-[var(--accent2)]"
            style={{ borderColor: 'var(--border-hover)', color: 'var(--text-secondary)' }}
          >
            详情
            <ArrowRight size={12} />
          </span>
        </div>
      </div>
    </Link>
  )
}

function FeaturedSmallCard({ model }: { model: HomeModel }) {
  return (
    <Link
      href={`/archive/${model.id}`}
      className="group flex overflow-hidden rounded-xl border transition-all duration-200"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
    >
      <div className="w-24 shrink-0 bg-[var(--bg-card2)]" />
      <div className="flex-1 p-3">
        <div className="mb-0.5 flex items-center gap-1.5">
          <span
            className="text-[10px] font-bold uppercase tracking-[0.06em]"
            style={{ color: 'var(--accent)' }}
          >
            {model.scale}
          </span>
          <span className="text-[10px] text-[var(--text-muted)]">{model.brand}</span>
        </div>
        <div className="mb-0.5 line-clamp-1 text-[13px] font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-white">
          {model.name}
        </div>
        <div className="line-clamp-1 text-[11px] text-[var(--text-muted)]">{model.series}</div>
        <div className="mt-1.5 flex items-center justify-between">
          <RatingRow rating={model.rating} count={model.ratingCount} />
          <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
            {model.releaseYear}
          </span>
        </div>
      </div>
    </Link>
  )
}

export default async function HomePage() {
  const { featuredModels, latestModels, manufacturers, contributors, stats } =
    await getHomeData()
  const heroModels = featuredModels.length > 0 ? featuredModels : latestModels
  const mainFeature = heroModels[0]
  const sideFeatures = heroModels.slice(1, 5)

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <section
        className="relative flex min-h-[380px] flex-col justify-center overflow-hidden px-8 py-12"
        style={{ background: 'linear-gradient(170deg, #0c0e14 0%, #09090b 60%)' }}
      >
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-[60%]"
          style={{
            background:
              'radial-gradient(ellipse 80% 70% at 85% 50%, rgba(6,182,212,0.1) 0%, rgba(139,92,246,0.06) 40%, transparent 70%)',
          }}
        />
        <div
          className="pointer-events-none absolute bottom-0 left-0 h-40 w-40 opacity-30"
          style={{
            background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage:
              'linear-gradient(var(--border-hover) 1px, transparent 1px), linear-gradient(90deg, var(--border-hover) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative max-w-[560px]">
          <div
            className="mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]"
            style={{
              color: 'var(--accent)',
              borderColor: 'rgba(6,182,212,0.25)',
              background: 'rgba(6,182,212,0.06)',
            }}
          >
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ background: 'var(--accent)', boxShadow: '0 0 6px var(--accent)' }}
            />
            Precision Model Archive
          </div>
          <h1 className="mb-4 text-[clamp(36px,5vw,58px)] font-black uppercase leading-none tracking-[-0.04em] text-[var(--text-primary)]">
            PMA
          </h1>
          <p className="mb-8 max-w-[400px] text-[14px] leading-7 text-[var(--text-secondary)]">
            聚合模型档案、作品展示、品牌索引与社区内容，让前台浏览、检索和发现都落在同一套体验里。
          </p>
          <div className="flex gap-8">
            <HeroStat value={formatNumber(stats.kitCount)} label="档案模型" />
            <div className="h-10 w-px" style={{ background: 'var(--border)' }} />
            <HeroStat value={formatNumber(stats.manufacturerCount)} label="厂商品牌" />
            <div className="h-10 w-px" style={{ background: 'var(--border)' }} />
            <HeroStat value={formatNumber(stats.contributorCount)} label="活跃成员" />
          </div>
        </div>
      </section>

      <section className="px-8 pb-2 pt-5">
        <div
          className="relative overflow-hidden rounded-xl border transition-all duration-300"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <form action="/search" className="flex items-center">
            <div className="px-4 text-[var(--text-muted)]">
              <Search size={16} />
            </div>
            <input
              id="hero-search"
              name="q"
              type="text"
              placeholder="搜索模型名称、品牌、系列或档案编号..."
              className="flex-1 bg-transparent py-3.5 text-[14px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
            />
            <button
              className="mr-2 rounded-lg px-5 py-2 text-[13px] font-bold uppercase tracking-[0.06em] text-white"
              style={{ background: 'linear-gradient(135deg, var(--accent2-dim) 0%, var(--accent2) 100%)' }}
            >
              搜索
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-8 py-6 lg:grid-cols-[1fr_296px]">
        <div>
          <SectionTitle title="精选档案" href="/archive?featured=true" />
          <div className="grid gap-3 md:grid-cols-2">
            {mainFeature ? <FeaturedMainCard model={mainFeature} /> : null}
            <div className="grid grid-rows-4 gap-3">
              {sideFeatures.map((model) => (
                <FeaturedSmallCard key={model.id} model={model} />
              ))}
            </div>
          </div>

          <div className="mt-8">
            <SectionTitle title="最新入库" href="/archive?sort=newest" />
            <div
              className="overflow-hidden rounded-xl border"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              {latestModels.map((model) => (
                <Link
                  key={model.id}
                  href={`/archive/${model.id}`}
                  className="group flex items-center gap-4 border-b px-4 py-3.5 last:border-b-0 transition-colors hover:bg-white/[0.02]"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="h-12 w-16 shrink-0 rounded-lg bg-[var(--bg-card2)]" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-0.5 flex items-center gap-1.5">
                      <span
                        className="text-[10px] font-bold uppercase tracking-[0.06em]"
                        style={{ color: 'var(--accent)' }}
                      >
                        {model.scale}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">/</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{model.brand}</span>
                    </div>
                    <div className="line-clamp-1 text-[13px] font-semibold text-[var(--text-primary)] transition-colors group-hover:text-white">
                      {model.name}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-muted)]">
                      {model.series}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <RatingRow rating={model.rating} count={model.ratingCount} />
                    <div className="mt-1 text-[11px] tabular-nums text-[var(--text-muted)]">
                      {model.releaseYear}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <SectionTitle title="厂商索引" href="/manufacturers" />
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {manufacturers.map((manufacturer) => (
                <Link
                  key={manufacturer.id}
                  href={`/manufacturers/${manufacturer.id}`}
                  className="group rounded-xl border px-4 py-4 text-center transition-all duration-200 hover:-translate-y-0.5"
                  style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
                >
                  <div className="mb-1 text-[13px] font-bold uppercase tracking-[0.04em] text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent2)]">
                    {manufacturer.nameEn || manufacturer.name}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">{manufacturer.name}</div>
                  <div
                    className="mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      background: 'var(--accent-subtle)',
                      color: 'var(--accent)',
                      border: '1px solid rgba(6,182,212,0.15)',
                    }}
                  >
                    {formatNumber(manufacturer.kitCount)} 条档案
                  </div>
                </Link>
              ))}
            </div>
            <Link
              href="/manufacturers"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-[13px] font-semibold transition-all duration-200 hover:-translate-y-0.5"
              style={{
                background: 'var(--bg-card)',
                borderColor: 'var(--border)',
                color: 'var(--text-secondary)',
              }}
            >
              浏览全部厂商
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="space-y-5">
          <div
            className="overflow-hidden rounded-xl border"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
          >
            <div className="px-4 pb-1 pt-4">
              <SectionTitle title="贡献者排行" href="/rankings" />
            </div>
            <div>
              {contributors.map((user, index) => (
                <div
                  key={user.id}
                  className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="w-5 text-[12px] font-bold tabular-nums text-[var(--text-muted)]">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold text-[var(--text-primary)]"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(6,182,212,0.2) 0%, rgba(139,92,246,0.2) 100%)',
                      border: '1.5px solid rgba(255,255,255,0.08)',
                    }}
                  >
                    {user.username.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                      {user.username}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {user.level?.name || '贡献者'}
                    </div>
                  </div>
                  <div
                    className="rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums"
                    style={{
                      background: 'var(--accent-subtle)',
                      color: 'var(--accent)',
                      border: '1px solid rgba(6,182,212,0.15)',
                    }}
                  >
                    {formatNumber(user.totalScore || user.score || 0)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="overflow-hidden rounded-xl border"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
          >
            <div className="px-4 pb-1 pt-4">
              <SectionTitle title="数据库概览" />
            </div>
            <div>
              {[
                { label: '已收录模型', value: formatNumber(stats.kitCount) },
                {
                  label: '厂商条目数',
                  value: formatNumber(stats.manufacturerCount),
                },
                { label: '参考图片数', value: formatNumber(stats.imageCount) },
                { label: '用户贡献数', value: formatNumber(stats.contributorCount) },
              ].map((item, index, array) => (
                <div
                  key={item.label}
                  className={`flex items-center justify-between px-4 py-3 ${index < array.length - 1 ? 'border-b' : ''}`}
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span className="text-[12px] text-[var(--text-secondary)]">{item.label}</span>
                  <span className="text-[13px] font-bold tabular-nums text-[var(--text-primary)]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
