import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/rankings/users
 * 用户积分排行榜
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')

    // 获取用户排行榜
    const users = await prisma.user.findMany({
      where: { isActive: true },
      orderBy: { totalScore: 'desc' },
      take: limit,
      include: {
        level: true,
        unlockedTitles: {
          where: { isEquipped: true },
          include: { title: true },
        },
      },
    })

    // 格式化返回
    const rankings = users.map((user, index) => {
      const equippedTitle = user.unlockedTitles[0]?.title

      return {
        rank: index + 1,
        id: user.id,
        username: user.username,
        avatar: user.avatar,
        score: user.score,
        totalScore: user.totalScore,
        level: user.level ? {
          name: user.level.name,
          badge: user.level.badge,
          color: user.level.color,
          effect: user.level.effect,
        } : null,
        equippedTitle: equippedTitle ? {
          name: equippedTitle.name,
          badge: equippedTitle.badge,
          color: equippedTitle.color,
        } : null,
        contributions: user.contributions,
        reviews: user.reviews,
        works: user.works,
      }
    })

    // 统计数据
    const totalUsers = await prisma.user.count({ where: { isActive: true } })
    const totalScore = await prisma.user.aggregate({
      _sum: { totalScore: true },
    })

    return NextResponse.json({
      rankings,
      stats: {
        totalUsers,
        totalScore: totalScore._sum.totalScore || 0,
      },
    })
  } catch (error) {
    console.error('Error fetching user rankings:', error)
    return NextResponse.json({ error: 'Failed to fetch rankings' }, { status: 500 })
  }
}
