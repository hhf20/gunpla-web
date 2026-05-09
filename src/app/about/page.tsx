'use client'

import { useState, useEffect } from 'react'
import { Database, Users, Award, Heart } from 'lucide-react'
import { Card, CardBody } from '@/components/ui/Card'
import Link from 'next/link'

interface Stats {
  kitCount: number
  manufacturerCount: number
  contributorCount: number
  imageCount: number
}

export default function AboutPage() {
  const [stats, setStats] = useState<Stats>({ kitCount: 0, manufacturerCount: 0, contributorCount: 0, imageCount: 0 })

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch('/api/stats')
        if (res.ok) {
          const data = await res.json()
          if (data.stats) setStats(data.stats)
        }
      } catch {}
    }
    loadStats()
  }, [])

  const statCards = [
    { icon: Database, label: '收录模型', value: stats.kitCount, color: 'text-[var(--accent2)]' },
    { icon: Users, label: '活跃爱好者', value: stats.contributorCount, color: 'text-emerald-400' },
    { icon: Award, label: '贡献者', value: stats.manufacturerCount, color: 'text-[var(--gold)]' },
    { icon: Heart, label: '收藏作品', value: stats.imageCount, color: 'text-red-400' },
  ]

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      {/* Hero */}
      <section className="border-b border-[var(--border)]" style={{ background: 'linear-gradient(180deg, #090b0e 0%, #0d1117 100%)' }}>
        <div className="max-w-4xl mx-auto px-6 py-16 text-center">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center text-2xl font-black"
            style={{ background: 'linear-gradient(135deg, var(--accent2), #1a8a5a)', border: '2px solid rgba(255,255,255,0.2)' }}>
            金
          </div>
          <h1 className="text-3xl font-bold text-white mb-3">关于金屋藏胶</h1>
          <p className="text-slate-400 max-w-2xl mx-auto leading-relaxed">
            金屋藏胶是一个社区共建的塑料模型资料库，致力于让每一盒模型都被记录。
            无论你是资深收藏家还是刚入门的爱好者，这里都是你探索模型世界的最佳伙伴。
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-6 py-16">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {statCards.map((s, i) => (
            <Card key={i} className="text-center">
              <CardBody>
                <s.icon size={24} className={`mx-auto mb-2 ${s.color}`} />
                <div className="text-2xl font-bold text-white">{s.value > 0 ? `${s.value.toLocaleString()}+` : '—'}</div>
                <div className="text-[10px] text-slate-500">{s.label}</div>
              </CardBody>
            </Card>
          ))}
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-lg font-semibold text-white mb-3">我们的使命</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              塑料模型是技术与艺术的结晶，每一盒套件背后都有其独特的故事。
              我们相信，准确的数据和活跃的社区能让模型文化更加繁荣。
              金屋藏胶的目标是成为模型爱好者最可靠的信息来源，同时也是一个温暖的交流平台。
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-3">社区共建</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              金屋藏胶的数据来自全球社区的爱好者贡献。每个人都有机会成为数据的贡献者：
            </p>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { title: '我要贡献', desc: '为数据库添加新模型条目', href: '/contribute', color: 'var(--accent2)' },
                { title: '上传作品', desc: '分享你的制作成品', href: '/works', color: 'var(--accent)' },
                { title: '我要投稿', desc: '发表教程、评测等文章', href: '/submit', color: 'var(--gold)' },
              ].map(item => (
                <Link key={item.title} href={item.href}
                  className="block p-4 rounded-xl border transition-all hover:border-white/20"
                  style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                  <div className="text-sm font-semibold mb-1" style={{ color: item.color }}>{item.title}</div>
                  <div className="text-xs text-slate-500">{item.desc}</div>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white mb-3">数据来源</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              我们的数据来自多个渠道：官方资料、实物测量、用户反馈和专业审核。
              每一条信息都会经过社区验证，确保准确性和时效性。
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 p-6 rounded-2xl border text-center"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <h3 className="text-lg font-semibold text-white mb-2">加入我们</h3>
          <p className="text-sm text-slate-400 mb-4">
            无论是贡献数据、上传作品还是分享知识，你的参与都让金屋藏胶变得更好。
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link href="/contribute" className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all hover:opacity-90"
              style={{ background: 'var(--accent2)' }}>
              我要贡献
            </Link>
            <Link href="/works" className="px-4 py-2 rounded-lg text-sm font-medium border transition-all hover:border-white/20"
              style={{ background: 'var(--bg-card2)', borderColor: 'var(--border)', color: 'var(--accent)' }}>
              上传作品
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
