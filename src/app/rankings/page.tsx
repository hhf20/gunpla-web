'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { ChevronRight, Crown, Medal, Trophy, Zap } from 'lucide-react'

import { Card, CardBody } from '@/components/ui/Card'
import { UserLevelBadge } from '@/components/ui/UserLevelBadge'
import { formatNumber } from '@/lib/utils'

interface RankedUser {
  rank: number
  id: string
  username: string
  avatar: string | null
  score: number
  totalScore: number
  level: {
    name: string
    badge: string
    color: string
    effect: string | null
  } | null
  equippedTitle: {
    name: string
    badge: string
    color: string
  } | null
  contributions: number
  reviews: number
  works: number
}

interface RankingsData {
  rankings: RankedUser[]
  stats: {
    totalUsers: number
    totalScore: number
  }
}

const rankTabs = [
  { id: 'points', label: '积分排行', icon: Trophy },
  { id: 'contributions', label: '贡献排行', icon: Zap },
]

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 text-sm font-bold text-[var(--bg-base)] shadow-[0_0_12px_rgba(251,191,36,0.4)]">
        1
      </div>
    )
  }

  if (rank === 2) {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-slate-300 to-slate-500 text-sm font-bold text-[var(--bg-base)]">
        2
      </div>
    )
  }

  if (rank === 3) {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-600 to-amber-800 text-sm font-bold text-white">
        3
      </div>
    )
  }

  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border2)] bg-[var(--bg-card2)] text-sm font-semibold text-slate-400">
      {rank}
    </div>
  )
}

export default function RankingsPage() {
  const [activeTab, setActiveTab] = useState('points')
  const [rankings, setRankings] = useState<RankedUser[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ totalUsers: 0, totalScore: 0 })

  useEffect(() => {
    async function fetchRankings() {
      try {
        const response = await fetch('/api/rankings/users?limit=50')
        if (!response.ok) throw new Error('Failed to fetch')

        const data: RankingsData = await response.json()
        setRankings(data.rankings)
        setStats(data.stats)
      } catch (error) {
        console.error('Error fetching rankings:', error)
      } finally {
        setLoading(false)
      }
    }

    void fetchRankings()
  }, [])

  const sortedRankings =
    activeTab === 'points'
      ? [...rankings].sort(
          (first, second) =>
            (second.totalScore ?? second.score) - (first.totalScore ?? first.score)
        )
      : [...rankings].sort((first, second) => second.contributions - first.contributions)

  const displayedRankings = sortedRankings.slice(0, 10).map((user, index) => ({
    ...user,
    rank: index + 1,
  }))

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-base)]">
        <div className="animate-pulse text-[var(--accent2)]">加载中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div className="absolute inset-0">
          <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-[var(--accent2)]/5 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-[var(--gold)]/5 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 py-16">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--gold)] to-amber-600 shadow-[0_0_24px_rgba(232,164,32,0.3)]">
              <Trophy className="text-[var(--bg-base)]" size={24} fill="var(--bg-base)" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white">玩家排行榜</h1>
              <p className="mt-0.5 text-sm text-slate-400">基于积分和社区贡献度的综合排行。</p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-4 gap-4">
            {[
              {
                label: '上榜玩家',
                value: stats.totalUsers,
                sub: '活跃用户',
                color: 'text-[var(--accent2)]',
              },
              {
                label: '积分总额',
                value: formatNumber(stats.totalScore),
                sub: '总积分',
                color: 'text-[var(--gold)]',
              },
              {
                label: 'TOP10 门槛',
                value: displayedRankings[9]
                  ? formatNumber(displayedRankings[9].totalScore ?? displayedRankings[9].score)
                  : 0,
                sub: '最新数据',
                color: 'text-emerald-400',
              },
              {
                label: '本周新晋',
                value: 3,
                sub: '较上周',
                color: 'text-purple-400',
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]/60 p-4 backdrop-blur-sm"
              >
                <div className="mb-1 text-xs text-slate-500">{stat.label}</div>
                <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                <div className="mt-0.5 text-[10px] text-slate-500">{stat.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2">
          {rankTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-5 py-2.5 text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'border-[var(--accent2)]/30 bg-[var(--accent2)]/20 text-[var(--accent2)]'
                  : 'border-[var(--border)] bg-[var(--bg-card)] text-slate-400 hover:border-[var(--accent2)]/30 hover:text-white'
              }`}
            >
              <tab.icon size={14} />
              {tab.label}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-2.5 py-1 text-[10px] font-medium text-[var(--accent)]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--success)]" />
              实时更新
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
                <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                  <Medal size={16} className="text-[var(--gold)]" />
                  {activeTab === 'points' ? '积分排行 TOP 10' : '贡献排行 TOP 10'}
                </h2>
                <span className="text-[10px] text-slate-500">每周更新</span>
              </div>

              {displayedRankings.length > 0 ? (
                <div className="divide-y divide-[var(--border)]">
                  {displayedRankings.map((user) => (
                    <a
                      key={user.id}
                      href={`/user/${user.id}`}
                      className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-white/[0.02]"
                    >
                      <RankBadge rank={user.rank} />

                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg text-sm font-bold"
                        style={{
                          background: user.level
                            ? `linear-gradient(135deg, ${user.level.color}30, ${user.level.color}10)`
                            : 'linear-gradient(135deg, var(--accent2), var(--accent))',
                        }}
                      >
                        {user.avatar ? (
                          <Image
                            src={user.avatar}
                            alt={user.username}
                            width={48}
                            height={48}
                            unoptimized
                            className="h-full w-full rounded-lg object-cover"
                          />
                        ) : (
                          user.username.slice(0, 2).toUpperCase()
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-0.5 flex items-center gap-2">
                          <span className="text-sm font-semibold text-white transition-colors group-hover:text-[var(--accent2)]">
                            {user.username}
                          </span>
                          {user.level ? (
                            <UserLevelBadge
                              level={{
                                name: user.level.name,
                                badge: user.level.badge,
                                color: user.level.color,
                                effect: user.level.effect,
                              }}
                              size="sm"
                            />
                          ) : null}
                        </div>
                        <p className="truncate text-[11px] text-slate-500">
                          {user.level
                            ? `${user.level.name} · ${user.contributions} 次贡献`
                            : `${user.contributions} 次贡献`}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <div className="text-lg font-bold text-[var(--gold)]">
                          {formatNumber(
                            activeTab === 'points'
                              ? (user.totalScore ?? user.score)
                              : user.contributions
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {activeTab === 'points' ? '积分' : '贡献'}
                        </div>
                      </div>

                      <ChevronRight
                        size={16}
                        className="text-slate-600 transition-colors group-hover:text-[var(--accent2)]"
                      />
                    </a>
                  ))}
                </div>
              ) : (
                <CardBody className="!py-12 text-center">
                  <Trophy size={48} className="mx-auto mb-4 text-slate-600" />
                  <h3 className="text-lg font-semibold text-white">暂无排行数据</h3>
                  <p className="mt-2 text-sm text-slate-400">成为第一批上榜的玩家吧。</p>
                </CardBody>
              )}
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <div className="border-b border-[var(--border)] px-5 py-4">
                <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                  <Crown size={16} className="text-[var(--gold)]" />
                  等级分布
                </h2>
              </div>
              <div className="space-y-3 p-5">
                {['胶圈萌新', '初级玩家', '中级玩家', '高级玩家', '资深玩家'].map(
                  (levelName, index) => {
                    const count =
                      rankings.filter((user) => user.level?.name === levelName).length ||
                      Math.max(0, 10 - index * 2)

                    return (
                      <div key={levelName} className="flex items-center gap-3">
                        <div className="w-16 text-[10px] text-slate-400">{levelName}</div>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-input)]">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.min(
                                100,
                                (count / Math.max(1, stats.totalUsers)) * 100
                              )}%`,
                              backgroundColor: [
                                '#9CA3AF',
                                '#3B82F6',
                                '#22C55E',
                                '#F59E0B',
                                '#EF4444',
                              ][index],
                            }}
                          />
                        </div>
                        <div className="w-8 text-right text-[10px] text-slate-500">{count}</div>
                      </div>
                    )
                  }
                )}
              </div>
            </Card>

            <Card>
              <div className="border-b border-[var(--border)] px-5 py-4">
                <h2 className="text-base font-semibold text-white">积分段位</h2>
              </div>
              <div className="space-y-3 p-5">
                {[
                  {
                    label: '传说',
                    range: '10000+',
                    color: 'text-yellow-400',
                    count: rankings.filter((user) => user.totalScore >= 10000).length,
                  },
                  {
                    label: '钻石',
                    range: '5000-9999',
                    color: 'text-blue-400',
                    count: rankings.filter(
                      (user) => user.totalScore >= 5000 && user.totalScore < 10000
                    ).length,
                  },
                  {
                    label: '金牌',
                    range: '2000-4999',
                    color: 'text-amber-400',
                    count: rankings.filter(
                      (user) => user.totalScore >= 2000 && user.totalScore < 5000
                    ).length,
                  },
                  {
                    label: '白银',
                    range: '500-1999',
                    color: 'text-slate-400',
                    count: rankings.filter(
                      (user) => user.totalScore >= 500 && user.totalScore < 2000
                    ).length,
                  },
                  {
                    label: '青铜',
                    range: '0-499',
                    color: 'text-orange-400',
                    count: rankings.filter((user) => user.totalScore < 500).length,
                  },
                ].map((tier) => (
                  <div key={tier.label} className="flex items-center gap-3">
                    <div className={`w-8 text-[10px] ${tier.color}`}>{tier.label}</div>
                    <div className="flex-1 text-[10px] text-slate-500">{tier.range}</div>
                    <div className="text-xs font-semibold text-white">{tier.count}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}
