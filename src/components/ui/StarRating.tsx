import { Star } from 'lucide-react'

interface StarRatingProps {
  rating: number
  count?: number
  size?: 'sm' | 'md' | 'lg'
  showCount?: boolean
}

export function StarRating({
  rating,
  count,
  size = 'sm',
  showCount = true,
}: StarRatingProps) {
  const sizeMap = { sm: 12, md: 16, lg: 20 }
  const pxSize = sizeMap[size]

  const full = Math.floor(rating)
  const hasHalf = rating % 1 >= 0.3

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[...Array(5)].map((_, i) => {
          if (i < full) {
            return (
              <Star
                key={i}
                size={pxSize}
                className="text-[var(--star)] fill-[var(--star)] transition-transform duration-150 hover:scale-125"
              />
            )
          }
          if (i === full && hasHalf) {
            return (
              <div
                key={i}
                className="relative"
                style={{ width: pxSize, height: pxSize }}
              >
                <Star
                  size={pxSize}
                  className="text-[var(--text-muted)] absolute top-0 left-0"
                />
                <div
                  className="overflow-hidden"
                  style={{ width: pxSize * 0.5 }}
                >
                  <Star
                    size={pxSize}
                    className="text-[var(--star)] fill-[var(--star)]"
                  />
                </div>
              </div>
            )
          }
          return (
            <Star
              key={i}
              size={pxSize}
              className="text-[var(--text-muted)] transition-transform duration-150 hover:scale-125"
            />
          )
        })}
      </div>
      <span className="text-[var(--star)] font-semibold text-xs tabular-nums">
        {rating.toFixed(1)}
      </span>
      {showCount && count != null && (
        <span className="text-[var(--text-muted)] text-[11px] tabular-nums">
          ({count})
        </span>
      )}
    </div>
  )
}
