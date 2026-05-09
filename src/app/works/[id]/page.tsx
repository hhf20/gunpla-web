import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Eye, Heart } from 'lucide-react'

interface WorkDetail {
  id: string
  title: string
  description?: string | null
  category: string
  tags: string[]
  imageUrls: string[]
  coverImageUrl?: string | null
  modelName?: string | null
  authorName: string
  reviewStatus: string
  reviewNote?: string | null
  viewerIsOwner?: boolean
  views: number
  likes: number
  createdAt: string
  model?: {
    id: string
    name: string
    brand: string
    scale: string
    grade: string
    series: string
  } | null
}

async function getWork(id: string): Promise<WorkDetail | null> {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_SITE_URL || 'http://127.0.0.1:3001'}/api/works/${id}`,
    {
      cache: 'no-store',
    }
  )

  if (response.status === 404) {
    return null
  }

  if (!response.ok) {
    throw new Error('Failed to load work detail')
  }

  const data = await response.json()
  return data.work ?? null
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const work = await getWork(id)

  if (!work) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <Link
          href="/works"
          className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft size={14} />
          返回作品库
        </Link>

        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.85fr]">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]">
              {work.coverImageUrl ? (
                <Image
                  src={work.coverImageUrl}
                  alt={work.title}
                  width={1200}
                  height={900}
                  unoptimized
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="aspect-[4/3] w-full bg-[var(--bg-card2)]" />
              )}
            </div>

            {work.imageUrls.length > 1 ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {work.imageUrls.map((url) => (
                  <div
                    key={url}
                    className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)]"
                  >
                    <Image
                      src={url}
                      alt={work.title}
                      width={800}
                      height={800}
                      unoptimized
                      className="aspect-square w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--accent)]/10 px-3 py-1 text-xs font-medium text-[var(--accent)]">
                  {work.category}
                </span>
                {work.viewerIsOwner ? (
                  <span
                    className={`rounded-full border px-3 py-1 text-xs ${
                      work.reviewStatus === 'approved'
                        ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
                        : work.reviewStatus === 'rejected'
                          ? 'border-rose-500/20 bg-rose-500/10 text-rose-300'
                          : 'border-amber-500/20 bg-amber-500/10 text-amber-300'
                    }`}
                  >
                    {work.reviewStatus === 'approved'
                      ? '审核通过'
                      : work.reviewStatus === 'rejected'
                        ? '审核未通过'
                        : '审核中'}
                  </span>
                ) : null}
                <span className="text-xs text-[var(--text-muted)]">
                  {new Date(work.createdAt).toLocaleDateString('zh-CN')}
                </span>
              </div>

              <h1 className="text-2xl font-bold text-[var(--text-primary)]">{work.title}</h1>
              <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)]">
                {work.description || '作者暂时还没有补充这件作品的制作说明。'}
              </p>

              <div className="mt-5 flex items-center gap-5 text-sm text-[var(--text-muted)]">
                <span>{work.authorName}</span>
                <span className="flex items-center gap-1.5">
                  <Eye size={14} /> {work.views}
                </span>
                <span className="flex items-center gap-1.5">
                  <Heart size={14} /> {work.likes}
                </span>
              </div>

              {work.tags.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {work.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg-card2)] px-3 py-1 text-xs text-[var(--text-muted)]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}

              {work.viewerIsOwner && work.reviewNote ? (
                <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                  审核备注：{work.reviewNote}
                </div>
              ) : null}
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">关联模型</h2>
              {work.model ? (
                <div className="mt-4 space-y-2 text-sm text-[var(--text-secondary)]">
                  <div className="font-medium text-[var(--text-primary)]">{work.model.name}</div>
                  <div>{work.model.brand}</div>
                  <div>
                    {work.model.scale} / {work.model.grade}
                  </div>
                  <div>{work.model.series}</div>
                  <Link
                    href={`/archive/${work.model.id}`}
                    className="inline-flex text-sm text-[var(--accent)] transition-colors hover:opacity-80"
                  >
                    查看模型档案
                  </Link>
                </div>
              ) : (
                <p className="mt-4 text-sm text-[var(--text-muted)]">
                  这件作品暂未关联模型档案。
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
