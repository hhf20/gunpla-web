'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Search, Star, TrendingUp, FileText, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FadeIn } from '@/components/ui/FadeIn'

interface Category {
  id: string
  slug: string
  title: string
  description: string | null
  icon: string | null
  _count: { articles: number }
}

interface Article {
  id: string
  slug: string
  title: string
  views: number
  rating: number
  isHot: boolean
  author: string | null
  createdAt: string
  category: { id: string; slug: string; title: string }
}

const quickLinks = [
  { title: '术语表', href: '/encyclopedia', desc: '常见模型术语解释' },
  { title: '比例换算', href: '/encyclopedia', desc: '模型比例与尺寸换算' },
  { title: '颜色对照表', href: '/encyclopedia', desc: '各品牌漆料对照' },
  { title: '板件术语', href: '/encyclopedia', desc: '板件编号与零件识别' },
]

export default function EncyclopediaPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/encyclopedia/categories').then(r => r.json()),
      fetch('/api/encyclopedia?limit=50').then(r => r.json()),
    ]).then(([catData, artData]) => {
      setCategories(catData.categories || [])
      setArticles(artData.articles || [])
    }).finally(() => setLoading(false))
  }, [])

  const filteredArticles = articles.filter(a => {
    if (activeCategory && a.category.id !== activeCategory) return false
    if (searchQuery.trim() && !a.title.toLowerCase().includes(searchQuery.toLowerCase())) return false
    return true
  })

  // 按分类分组
  const groupedByCategory = categories.map(cat => ({
    ...cat,
    articles: filteredArticles.filter(a => a.category.id === cat.id),
  })).filter(cat => cat.articles.length > 0)

  const hotArticles = [...articles].sort((a, b) => b.views - a.views).slice(0, 5)

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      {/* Header */}
      <section className="border-b border-[var(--border)]" style={{ background: 'var(--bg-card)' }}>
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <FadeIn direction="down">
              <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-3">百科全书</h1>
              <p className="text-[13px] text-[var(--text-muted)] mb-6 leading-relaxed">
                由社区共同编写的模型知识库，涵盖制作技法、品牌历史、工具评测等全方位内容
              </p>
            </FadeIn>
            <FadeIn direction="up" delay={100}>
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索文章、教程、术语..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-all duration-300 focus:border-[var(--accent)]/40"
                  style={{ background: 'var(--bg-input)', borderColor: 'var(--border)' }}
                />
              </div>
            </FadeIn>
          </div>

          {/* 快速链接 */}
          <FadeIn direction="up" delay={200}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {quickLinks.map(link => (
                <Link key={link.title} href={link.href}
                  className="p-4 rounded-xl border border-[var(--border)] hover:border-[var(--border-hover)] transition-all group"
                  style={{ background: 'var(--bg-card)' }}>
                  <h3 className="text-[13px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors mb-1">
                    {link.title}
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">{link.desc}</p>
                </Link>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={32} className="animate-spin text-[var(--accent)]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
            {/* 主内容 */}
            <div>
              {/* 分类筛选 */}
              <div className="flex flex-wrap gap-2 mb-6">
                <button
                  onClick={() => setActiveCategory(null)}
                  className={cn('px-4 py-2 rounded-lg text-[13px] transition-colors',
                    activeCategory === null ? 'text-[var(--bg-base)]' : 'border border-[var(--border)] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]')}
                  style={activeCategory === null ? { background: 'linear-gradient(135deg, var(--accent), var(--accent2))' } : { background: 'var(--bg-card)' }}
                >
                  全部 ({articles.length})
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
                    className={cn('px-4 py-2 rounded-lg text-[13px] transition-colors',
                      activeCategory === cat.id ? 'text-[var(--bg-base)]' : 'border border-[var(--border)] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]')}
                    style={activeCategory === cat.id ? { background: 'linear-gradient(135deg, var(--accent), var(--accent2))' } : { background: 'var(--bg-card)' }}
                  >
                    {cat.icon && <span className="mr-1">{cat.icon}</span>}
                    {cat.title} ({cat._count.articles})
                  </button>
                ))}
              </div>

              {/* 文章列表（按分类分组） */}
              {(activeCategory || !searchQuery ? groupedByCategory : [{ id: 'search', slug: 'search', title: '搜索结果', articles: filteredArticles, _count: { articles: filteredArticles.length }, description: null, icon: null }]).map((group, gi) => (
                <FadeIn key={group.id} direction="up" delay={gi * 80}>
                  <div className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                      {group.icon && <span className="text-lg">{group.icon}</span>}
                      <h2 className="text-base font-bold text-[var(--text-primary)]">{group.title}</h2>
                      <span className="text-[11px] text-[var(--text-muted)] ml-1">({group.articles.length})</span>
                    </div>
                    <div className="space-y-2">
                      {group.articles.map(article => (
                        <div
                          key={article.id}
                          className="group flex items-center justify-between p-4 rounded-xl border border-[var(--border)] hover:border-[var(--border-hover)] transition-all cursor-pointer"
                          style={{ background: 'var(--bg-card)' }}
                        >
                          <div className="flex items-center gap-3">
                            <FileText size={18} className="text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors shrink-0" />
                            <div>
                              <h3 className="text-[13px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                                {article.title}
                              </h3>
                              <div className="flex items-center gap-3 mt-1 text-[11px] text-[var(--text-muted)]">
                                <span className="flex items-center gap-1">
                                  <Star size={10} className="text-yellow-500" fill="currentColor" />
                                  {article.rating.toFixed(1)}
                                </span>
                                <span>{article.views.toLocaleString()} 阅读</span>
                                {article.author && <span>{article.author}</span>}
                              </div>
                            </div>
                          </div>
                          {article.isHot && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 shrink-0">热门</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </FadeIn>
              ))}

              {filteredArticles.length === 0 && (
                <div className="text-center py-20 text-[var(--text-muted)]">
                  <Search size={48} className="mx-auto mb-4 opacity-30" />
                  <p>未找到相关文章</p>
                </div>
              )}
            </div>

            {/* 侧边栏 */}
            <div className="space-y-6">
              {/* 热门文章 */}
              <div className="rounded-xl border border-[var(--border)] overflow-hidden" style={{ background: 'var(--bg-card)' }}>
                <div className="px-5 py-4 border-b border-[var(--border)] flex items-center gap-2">
                  <TrendingUp size={15} className="text-[var(--accent)]" />
                  <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">热门文章</h3>
                </div>
                <div className="p-4 space-y-3">
                  {hotArticles.map((art, i) => (
                    <div key={art.id} className="flex items-start gap-3 group cursor-pointer">
                      <span className={cn('text-xs font-bold tabular-nums w-4 shrink-0 mt-0.5',
                        i === 0 ? 'text-[var(--gold)]' : i <= 2 ? 'text-[var(--text-tertiary)]' : 'text-[var(--text-muted)]')}>
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-[12px] text-[var(--text-secondary)] group-hover:text-[var(--accent)] transition-colors leading-snug line-clamp-2">
                          {art.title}
                        </p>
                        <p className="text-[10px] text-[var(--text-muted)] mt-0.5">{art.views.toLocaleString()} 阅读</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 参与贡献 */}
              <div className="rounded-xl border border-[var(--border)] p-5" style={{ background: 'var(--bg-card)' }}>
                <h3 className="text-[13px] font-semibold text-[var(--text-primary)] mb-3">参与贡献</h3>
                <p className="text-[11px] text-[var(--text-muted)] mb-4 leading-relaxed">
                  你有专业知识想分享？投稿百科文章，帮助更多胶佬成长！
                </p>
                <Link href="/submit"
                  className="block text-center py-2 rounded-lg text-[12px] font-medium text-white transition-all hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent2))' }}>
                  我要投稿
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
