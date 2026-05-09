'use client'

import { Package, Search, FolderOpen, FileQuestion } from 'lucide-react'
import { Button } from './Button'

interface EmptyStateProps {
  type?: 'default' | 'search' | 'data' | 'error'
  title?: string
  description?: string
  action?: {
    label: string
    onClick?: () => void
    href?: string
  }
  className?: string
}

const icons = {
  default: Package,
  search: Search,
  data: FolderOpen,
  error: FileQuestion,
}

const defaults = {
  default: {
    title: '暂无数据',
    description: '这里还没有内容，稍后再来看看吧',
  },
  search: {
    title: '未找到结果',
    description: '尝试调整搜索关键词或筛选条件',
  },
  data: {
    title: '暂无内容',
    description: '开始添加第一条数据吧',
  },
  error: {
    title: '加载失败',
    description: '请检查网络连接后重试',
  },
}

export function EmptyState({
  type = 'default',
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  const Icon = icons[type]
  const defaultContent = defaults[type]

  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}>
      <div className="w-16 h-16 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-center mb-4">
        <Icon className="h-8 w-8 text-[var(--text-muted)]" />
      </div>

      <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1">
        {title || defaultContent.title}
      </h3>

      <p className="text-sm text-[var(--text-tertiary)] max-w-xs mb-4">
        {description || defaultContent.description}
      </p>

      {action && (
        action.href ? (
          <a href={action.href}>
            <Button variant="outline" size="sm">
              {action.label}
            </Button>
          </a>
        ) : (
          <Button variant="outline" size="sm" onClick={action.onClick}>
            {action.label}
          </Button>
        )
      )}
    </div>
  )
}
