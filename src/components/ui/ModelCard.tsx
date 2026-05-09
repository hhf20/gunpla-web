'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Bookmark, Eye } from 'lucide-react'
import { cn, formatNumber } from '@/lib/utils'
import { Model } from '@/types'
import { StarRating } from './StarRating'
import { Badge } from './Badge'

interface ModelCardProps {
  model: Model
  viewMode?: 'grid' | 'list'
}

function PlaceholderIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      className={className}
    >
      <rect x="25" y="10" width="30" height="24" rx="6" stroke="currentColor" strokeWidth="2" />
      <circle cx="33" cy="22" r="3" fill="currentColor" opacity="0.6" />
      <circle cx="47" cy="22" r="3" fill="currentColor" opacity="0.6" />
      <rect x="35" y="24" width="10" height="2" rx="1" fill="currentColor" opacity="0.4" />
      <path d="M30 34 L20 50 L20 65" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M50 34 L60 50 L60 65" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M32 34 L28 48 L22 46" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M48 34 L52 48 L58 46" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <rect x="28" y="34" width="24" height="22" rx="4" stroke="currentColor" strokeWidth="2" />
      <path d="M28 42 L52 42" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
      <circle cx="40" cy="38" r="4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export function ModelCard({ model, viewMode = 'grid' }: ModelCardProps) {
  const [isSaved, setIsSaved] = useState(model.inCollection ?? false)

  if (viewMode === 'list') {
    return (
      <Link href={`/archive/${model.id}`} className="block group">
        <div className="flex items-center gap-4 p-4 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl hover:border-[var(--border-hover)] hover:bg-[var(--bg-card2)] transition-all duration-200">
          <div className="shrink-0 w-20 h-20 rounded-lg bg-gradient-to-br from-[var(--bg-card2)] to-[var(--bg-base)] flex items-center justify-center">
            <PlaceholderIcon className="w-10 h-10 text-[var(--accent)] opacity-20" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="accent" size="sm">{model.grade}</Badge>
              <span className="text-[var(--text-muted)] text-xs">{model.scale}</span>
            </div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate group-hover:text-[var(--accent)] transition-colors duration-200">
              {model.name}
            </h3>
            <p className="text-xs text-[var(--text-muted)] truncate">{model.nameEn}</p>
          </div>
          <div className="shrink-0 flex items-center gap-6 text-xs text-[var(--text-tertiary)]">
            <StarRating rating={model.rating} count={model.ratingCount} size="sm" />
            <span className="flex items-center gap-1">
              <Eye size={12} /> {formatNumber(model.ratingCount * 14)}
            </span>
            {model.releasePrice && (
              <span className="text-[var(--gold)] font-semibold">¥{model.releasePrice.toLocaleString()}</span>
            )}
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link href={`/archive/${model.id}`} className="block group">
      <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl overflow-hidden hover:border-[var(--border-hover)] hover:shadow-[var(--shadow-lg)] hover:-translate-y-1 transition-all duration-300 ease-out">
        {/* Image area */}
        <div className="relative aspect-square bg-gradient-to-br from-[var(--bg-card2)] via-[var(--bg-base)] to-[var(--bg-card)] flex items-center justify-center overflow-hidden">
          {/* Placeholder with hover zoom */}
          <div className="w-24 h-24 text-[var(--accent)] opacity-15 group-hover:opacity-25 group-hover:scale-110 transition-all duration-500 ease-out">
            <PlaceholderIcon className="w-full h-full" />
          </div>

          {/* Hover overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Top badges */}
          <div className="absolute top-3 left-3 flex gap-2 z-10">
            {model.isLegendary && <Badge variant="gold" dot>传奇</Badge>}
            {model.editorPick && <Badge variant="purple" size="sm">编辑推荐</Badge>}
          </div>

          {/* Save button */}
          <button
            onClick={(e) => { e.preventDefault(); setIsSaved(!isSaved) }}
            className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center hover:bg-black/60 transition-all duration-200 active:scale-90"
          >
            <Bookmark
              size={14}
              className={cn(
                'transition-all duration-200',
                isSaved
                  ? 'text-[var(--gold)] fill-[var(--gold)] scale-110'
                  : 'text-white/70'
              )}
            />
          </button>

          {/* Grade + Scale at bottom */}
          <div className="absolute bottom-3 left-3 z-10">
            <Badge variant="accent">{model.grade}</Badge>
          </div>
          <div className="absolute bottom-3 right-3 z-10 text-[10px] text-[var(--text-tertiary)] bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full font-medium">
            {model.scale}
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-medium">
              {model.brand}
            </span>
            <span className="text-[var(--text-muted)]">·</span>
            <span className="text-[10px] text-[var(--text-muted)]">{model.releaseYear}</span>
          </div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-0.5 line-clamp-1 group-hover:text-[var(--accent)] transition-colors duration-200">
            {model.name}
          </h3>
          <p className="text-[11px] text-[var(--text-muted)] mb-3 line-clamp-1">{model.nameEn}</p>

          <div className="flex items-center justify-between">
            <StarRating rating={model.rating} count={model.ratingCount} size="sm" />
            {model.releasePrice && (
              <span className="text-[var(--gold)] font-bold text-sm">
                ¥{model.releasePrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
