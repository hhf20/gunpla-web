import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'

/**
 * GET /api/users
 * 获取用户列表，用于排行榜和用户展示。
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const orderBy = searchParams.get('orderBy') || 'totalScore'

    const users = await prisma.user.findMany({
      where: { isActive: true },
      orderBy: { [orderBy]: 'desc' },
      take: limit,
      include: {
        level: true,
      },
    })

    const formattedUsers = users.map((user, index) => ({
      rank: index + 1,
      id: user.id,
      username: user.username,
      avatar: user.avatar,
      score: user.score,
      totalScore: user.totalScore,
      level: user.level,
      title: user.title,
      contributions: user.contributions,
      reviews: user.reviews,
      collections: user.collections,
      works: user.works,
    }))

    return NextResponse.json({ users: formattedUsers })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }
}
