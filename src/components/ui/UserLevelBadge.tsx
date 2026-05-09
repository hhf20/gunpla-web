'use client'

import Image from 'next/image'

import { cn } from '@/lib/utils'

interface UserLevelBadgeProps {
  level?: {
    name: string
    badge: string
    color: string
    effect?: string | null
    maxScore?: number | null
  } | null
  title?: {
    name: string
    badge: string
    color: string
  } | null
  showTitle?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeClasses = {
  sm: {
    container: 'text-xs',
    badge: 'w-4 h-4 text-[10px]',
    name: 'text-[10px]',
  },
  md: {
    container: 'text-sm',
    badge: 'w-5 h-5 text-xs',
    name: 'text-xs',
  },
  lg: {
    container: 'text-base',
    badge: 'w-6 h-6 text-sm',
    name: 'text-sm',
  },
}

const effectClasses: Record<string, string> = {
  glow: 'animate-pulse shadow-[0_0_10px_currentColor]',
  flame: 'animate-bounce',
  rainbow:
    'bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500 bg-clip-text text-transparent animate-pulse',
  legendary: 'shadow-[0_0_20px_gold] border-yellow-400',
}

export function UserLevelBadge({
  level,
  title,
  showTitle = true,
  size = 'md',
  className,
}: UserLevelBadgeProps) {
  if (!level && !title) return null

  const sizes = sizeClasses[size]
  const displayItem = title && showTitle ? title : level

  if (!displayItem) return null

  const effect = level?.effect
  const effectClass = effect ? effectClasses[effect] : ''

  return (
    <div className={cn('flex items-center gap-1.5', sizes.container, className)}>
      <span
        className={cn(
          'inline-flex shrink-0 items-center justify-center rounded-full font-bold',
          sizes.badge,
          effectClass
        )}
        style={{
          backgroundColor: `${displayItem.color}20`,
          color: displayItem.color,
          border: `1.5px solid ${displayItem.color}`,
        }}
      >
        {displayItem.badge}
      </span>

      <span
        className={cn(
          'max-w-[100px] truncate font-medium',
          sizes.name,
          effect === 'rainbow' &&
            'bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500 bg-clip-text text-transparent'
        )}
        style={{ color: effect === 'rainbow' ? undefined : displayItem.color }}
      >
        {displayItem.name}
      </span>
    </div>
  )
}

interface LevelProgressBarProps {
  progress: number
  color?: string
  className?: string
}

export function LevelProgressBar({
  progress,
  color = '#3B82F6',
  className,
}: LevelProgressBarProps) {
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-gray-200', className)}>
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{
          width: `${Math.min(100, Math.max(0, progress))}%`,
          backgroundColor: color,
          boxShadow: `0 0 10px ${color}50`,
        }}
      />
    </div>
  )
}

interface UserCardProps {
  user: {
    username: string
    avatar?: string | null
    score: number
    totalScore: number
    level?: {
      name: string
      badge: string
      color: string
      effect?: string | null
      title: string
      maxScore?: number | null
    } | null
    title?: {
      name: string
      badge: string
      color: string
    } | null
  }
  showProgress?: boolean
  className?: string
}

export function UserLevelCard({
  user,
  showProgress = true,
  className,
}: UserCardProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="relative">
        <div
          className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full text-sm font-bold"
          style={{
            background: user.level
              ? `linear-gradient(135deg, ${user.level.color}30, ${user.level.color}10)`
              : '#E5E7EB',
            border: `2px solid ${user.level?.color || '#D1D5DB'}`,
          }}
        >
          {user.avatar ? (
            <Image
              src={user.avatar}
              alt={user.username}
              width={40}
              height={40}
              unoptimized
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            user.username.slice(0, 2).toUpperCase()
          )}
        </div>
        {user.level?.effect === 'legendary' && (
          <div className="absolute -inset-1 animate-pulse rounded-full border-2 border-yellow-400" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium">{user.username}</span>
          <UserLevelBadge level={user.level} title={user.title} size="sm" />
        </div>

        {showProgress && user.level && (
          <div className="mt-1">
            <div className="mb-0.5 flex items-center justify-between text-[10px] text-gray-500">
              <span>{user.level.title}</span>
              <span>{user.totalScore.toLocaleString()} 分</span>
            </div>
            <LevelProgressBar
              progress={(user.score / (user.level.maxScore || user.score + 1000)) * 100}
              color={user.level.color}
            />
          </div>
        )}
      </div>
    </div>
  )
}
