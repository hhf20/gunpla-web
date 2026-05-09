'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Calendar, ExternalLink, Globe, MapPin, Package, Star } from 'lucide-react'

interface ManufacturerModel {
  id: string
  name: string
  grade: string
  scale: string
  releaseYear: number | null
  rating: number
}

interface ManufacturerDetail {
  id: string
  name: string
  nameEn?: string | null
  country: string
  foundedYear?: number | null
  website?: string | null
  description?: string | null
  kitCount: number
  models: ManufacturerModel[]
}

export default function ManufacturerDetailPage() {
  const params = useParams()
  const manufacturerId = params.id as string

  const [manufacturer, setManufacturer] = useState<ManufacturerDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function loadManufacturer() {
      try {
        const res = await fetch(`/api/manufacturers/${manufacturerId}`)
        if (!res.ok) {
          if (!cancelled) {
            setManufacturer(null)
          }
          return
        }

        const data = await res.json()
        if (!cancelled) {
          setManufacturer(data.manufacturer ?? null)
        }
      } catch {
        if (!cancelled) {
          setManufacturer(null)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadManufacturer()

    return () => {
      cancelled = true
    }
  }, [manufacturerId])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-base)] text-slate-400">
        正在加载厂商信息...
      </div>
    )
  }

  if (!manufacturer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-base)] px-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">未找到厂商</h1>
          <p className="mt-2 text-slate-400">无法找到 ID 为 {manufacturerId} 的厂商。</p>
          <Link
            href="/manufacturers"
            className="mt-6 inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
          >
            返回厂商列表
          </Link>
        </div>
      </div>
    )
  }

  const models = manufacturer.models ?? []
  const averageRating = models.length
    ? (models.reduce((sum, item) => sum + (item.rating || 0), 0) / models.length).toFixed(1)
    : '0.0'

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-white">
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/5 text-2xl font-bold">
                {(manufacturer.nameEn || manufacturer.name).slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold">{manufacturer.name}</h1>
                {manufacturer.nameEn ? (
                  <p className="mt-1 text-slate-400">{manufacturer.nameEn}</p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {manufacturer.country}
                </span>
                {manufacturer.foundedYear ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    创立于 {manufacturer.foundedYear}
                  </span>
                ) : null}
                {manufacturer.website ? (
                  <a
                    href={manufacturer.website.startsWith('http') ? manufacturer.website : `https://${manufacturer.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300"
                  >
                    <Globe className="h-4 w-4" />
                    {manufacturer.website.replace(/^https?:\/\//, '')}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
              {manufacturer.description ? (
                <p className="max-w-3xl text-sm leading-7 text-slate-300">{manufacturer.description}</p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-4 lg:w-80">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="text-2xl font-bold">{manufacturer.kitCount}</div>
                <div className="mt-1 text-xs text-slate-400">模型总数</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="text-2xl font-bold text-amber-300">{averageRating}</div>
                <div className="mt-1 text-xs text-slate-400">平均评分</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="text-2xl font-bold">{models.length}</div>
                <div className="mt-1 text-xs text-slate-400">收录条目</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="text-2xl font-bold">{new Set(models.map((item) => item.grade)).size}</div>
                <div className="mt-1 text-xs text-slate-400">等级种类</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Package className="h-5 w-5 text-emerald-400" />
            厂商模型
          </h2>
          <Link href={`/archive?manufacturerId=${manufacturer.id}`} className="text-sm text-emerald-400 hover:text-emerald-300">
            查看全部
          </Link>
        </div>

        {models.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-white/5 p-10 text-center text-slate-400">
            暂无收录模型
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {models.map((model) => (
              <Link
                key={model.id}
                href={`/archive/${model.id}`}
                className="rounded-xl border border-white/10 bg-white/5 p-4 transition-colors hover:border-white/20 hover:bg-white/10"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-medium">{model.name}</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {model.grade} / {model.scale}
                    </p>
                  </div>
                  <div className="text-right text-xs text-slate-400">
                    {model.releaseYear ?? '--'}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                  <span>{model.grade}</span>
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <Star className="h-3.5 w-3.5" />
                    {Number(model.rating || 0).toFixed(1)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
