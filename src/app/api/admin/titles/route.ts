import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/admin/titles - 获取所有称号
export async function GET() {
  try {
    const titles = await prisma.userTitle.findMany({
      include: {
        _count: {
          select: {
            unlockedBy: true,
          },
        },
      },
      orderBy: [
        { rarity: 'desc' },
        { createdAt: 'desc' },
      ],
    })

    // 转换数据格式
    const formattedTitles = titles.map((t) => ({
      ...t,
      unlockedByCount: t._count.unlockedBy,
      _count: undefined,
    }))

    return NextResponse.json({ titles: formattedTitles })
  } catch (error) {
    console.error('Failed to fetch titles:', error)
    return NextResponse.json(
      { error: 'Failed to fetch titles' },
      { status: 500 }
    )
  }
}

// POST /api/admin/titles - 创建新称号
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      description,
      badge,
      color,
      rarity,
      condition,
      autoUnlock,
      unlockScore,
      unlockLevelId,
    } = body

    // 检查名称是否已存在
    const existing = await prisma.userTitle.findUnique({
      where: { name },
    })

    if (existing) {
      return NextResponse.json(
        { error: '称号名称已存在' },
        { status: 400 }
      )
    }

    const title = await prisma.userTitle.create({
      data: {
        name,
        description,
        badge,
        color,
        rarity,
        condition,
        autoUnlock,
        unlockScore,
        unlockLevelId,
      },
    })

    return NextResponse.json({ title }, { status: 201 })
  } catch (error) {
    console.error('Failed to create title:', error)
    return NextResponse.json(
      { error: 'Failed to create title' },
      { status: 500 }
    )
  }
}
