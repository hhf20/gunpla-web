'use client'

import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Grid3X3, Heart, Image as ImageIcon, LayoutGrid, Search, Upload } from 'lucide-react'

import { FadeIn } from '@/components/ui/FadeIn'
import { cn } from '@/lib/utils'
import { WORK_CATEGORIES } from '@/lib/works'

interface WorkItem {
  id: string
  title: string
  authorName: string
  category: string
  tags: string[]
  imageUrls: string[]
  coverImageUrl?: string | null
  modelName?: string | null
  views: number
  likes: number
  createdAt: string
}

const categories = ['全部', ...WORK_CATEGORIES]
const sortOptions = [
  { value: 'newest', label: '最新发布' },
  { value: 'most_viewed', label: '最多浏览' },
  { value: 'most_liked', label: '最多点赞' },
]

function WorkCard({
  work,
  viewMode,
  index,
}: {
  work: WorkItem
  viewMode: 'grid' | 'masonry'
  index: number
}) {
  const [isLiked, setIsLiked] = useState(false)
  const cover = work.coverImageUrl || work.imageUrls[0]

  if (viewMode === 'masonry') {
    return (
      <FadeIn delay={index * 40} direction="up">
        <div className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] transition-all duration-300 hover:border-[var(--border-hover)]">
          <Link href={`/works/${work.id}`}>
            <div className="relative aspect-[4/5]">
              {cover ? (
                <Image src={cover} alt={work.title} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[var(--bg-card2)]">
                  <ImageIcon size={32} className="text-[var(--text-muted)] opacity-40" />
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4">
                <div className="mb-1 text-sm font-semibold text-white">{work.title}</div>
                <div className="text-xs text-white/70">{work.authorName}</div>
              </div>
            </div>
          </Link>
        </div>
      </FadeIn>
    )
  }

  return (
    <FadeIn delay={index * 40} direction="up">
      <div className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-hover)]">
        <Link href={`/works/${work.id}`}>
          <div className="aspect-[4/3] overflow-hidden bg-[var(--bg-card2)]">
            {cover ? (
              <Image
                src={cover}
                alt={work.title}
                width={640}
                height={480}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <ImageIcon size={32} className="text-[var(--text-muted)] opacity-40" />
              </div>
            )}
          </div>
        </Link>
        <div className="space-y-3 p-4">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[var(--accent)]/10 px-2.5 py-1 text-[10px] font-medium text-[var(--accent)]">
              {work.category}
            </span>
            <span className="ml-auto text-[10px] text-[var(--text-muted)]">
              {new Date(work.createdAt).toLocaleDateString('zh-CN')}
            </span>
          </div>

          <div>
            <h3 className="line-clamp-1 text-sm font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
              {work.title}
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {work.authorName}
              {work.modelName ? ` / ${work.modelName}` : ''}
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {work.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--border)] bg-[var(--bg-card2)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
            <button
              onClick={() => setIsLiked((value) => !value)}
              className={cn(
                'rounded-lg p-1.5 transition-colors',
                isLiked ? 'text-[var(--error)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              )}
            >
              <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    </FadeIn>
  )
}

export default function WorksPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'masonry'>('grid')
  const [activeCategory, setActiveCategory] = useState('全部')
  const [sortBy, setSortBy] = useState('newest')
  const [searchQuery, setSearchQuery] = useState('')
  const [works, setWorks] = useState<WorkItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchWorks() {
      try {
        setLoading(true)
        const params = new URLSearchParams({
          limit: '60',
          sortBy,
        })
        if (activeCategory !== '全部') {
          params.set('category', activeCategory)
        }
        if (searchQuery.trim()) {
          params.set('search', searchQuery.trim())
        }

        const response = await fetch(`/api/works?${params.toString()}`)
        const data = await response.json()
        setWorks(data.works || [])
      } catch {
        setWorks([])
      } finally {
        setLoading(false)
      }
    }

    void fetchWorks()
  }, [activeCategory, searchQuery, sortBy])

  const filteredWorks = useMemo(() => works, [works])

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 60% 80% at 50% 0%, rgba(139,92,246,0.06) 0%, transparent 70%)' }}
        />
        <div className="relative mx-auto max-w-7xl px-6 py-10">
          <div className="mb-6 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h1 className="mb-2 text-3xl font-bold text-[var(--text-primary)]">作品库</h1>
              <p className="text-base text-[var(--text-tertiary)]">展示真实作品、制作过程和作者分享。</p>
            </div>
            <Link
              href="/works/upload"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent2))' }}
            >
              <Upload size={16} />
              上传作品
            </Link>
          </div>

          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative max-w-md flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="搜索作品、作者或关联模型"
                className="w-full rounded-xl border border-[var(--border)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] outline-none transition-all duration-200 hover:border-[var(--border-hover)] focus:border-[var(--accent)]"
                style={{ background: 'var(--bg-card)' }}
              />
            </div>

            <div className="flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="rounded-xl border border-[var(--border)] px-3 py-2.5 text-sm text-[var(--text-secondary)] outline-none"
                style={{ background: 'var(--bg-card)' }}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <div className="flex items-center rounded-xl border border-[var(--border)] p-1" style={{ background: 'var(--bg-card)' }}>
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'rounded-lg p-2 transition-all duration-200',
                    viewMode === 'grid'
                      ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                  )}
                >
                  <Grid3X3 size={16} />
                </button>
                <button
                  onClick={() => setViewMode('masonry')}
                  className={cn(
                    'rounded-lg p-2 transition-all duration-200',
                    viewMode === 'masonry'
                      ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                  )}
                >
                  <LayoutGrid size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  'whitespace-nowrap rounded-lg border px-4 py-2 text-sm transition-all duration-200',
                  activeCategory === category
                    ? 'border-[var(--accent)]/25 bg-[var(--accent)]/10 text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-tertiary)] hover:border-[var(--border-hover)] hover:text-[var(--text-secondary)]'
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6 flex items-center gap-6 text-xs text-[var(--text-muted)]">
          <span>共 {filteredWorks.length} 件作品</span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-[var(--text-muted)]">正在加载作品...</div>
        ) : filteredWorks.length === 0 ? (
          <div className="py-20 text-center">
            <ImageIcon size={48} className="mx-auto mb-4 text-[var(--text-muted)] opacity-40" />
            <h3 className="mb-2 text-lg font-semibold text-[var(--text-tertiary)]">还没有匹配的作品</h3>
            <p className="mb-4 text-sm text-[var(--text-muted)]">可以先上传第一件作品，或者换一个搜索词试试。</p>
            <Link
              href="/works/upload"
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent2))' }}
            >
              <Upload size={14} />
              去上传作品
            </Link>
          </div>
        ) : (
          <div
            className={cn(
              'gap-5',
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                : 'columns-1 space-y-5 sm:columns-2 lg:columns-4'
            )}
          >
            {filteredWorks.map((work, index) => (
              <WorkCard key={work.id} work={work} viewMode={viewMode} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
