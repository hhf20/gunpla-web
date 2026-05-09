import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/stats
 * 获取数据库统计信息
 */
export async function GET() {
  try {
    const [
      kitCount,
      manufacturerCount,
      contributorCount,
      imageCount,
    ] = await Promise.all([
      prisma.model.count(),
      prisma.manufacturer.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.model.count({ where: { NOT: { images: null } } }),
    ])

    const stats = {
      kitCount,
      manufacturerCount,
      contributorCount,
      imageCount,
    }

    return NextResponse.json({ stats })
  } catch (error) {
    console.error('Get stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
