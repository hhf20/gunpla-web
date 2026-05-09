import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/admin/levels - 获取所有等级
export async function GET() {
  try {
    const levels = await prisma.userLevel.findMany({
      include: {
        unlockTitle: {
          select: {
            name: true,
            badge: true,
          },
        },
      },
      orderBy: {
        order: 'asc',
      },
    })

    return NextResponse.json({ levels })
  } catch (error) {
    console.error('Failed to fetch levels:', error)
    return NextResponse.json(
      { error: 'Failed to fetch levels' },
      { status: 500 }
    )
  }
}

// POST /api/admin/levels - 创建新等级
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      order,
      name,
      title,
      description,
      badge,
      color,
      effect,
      minScore,
      maxScore,
      unlockTitleId,
      permissions,
    } = body

    // 检查order是否已存在
    const existing = await prisma.userLevel.findUnique({
      where: { order },
    })

    if (existing) {
      return NextResponse.json(
        { error: '等级顺序已存在' },
        { status: 400 }
      )
    }

    const level = await prisma.userLevel.create({
      data: {
        order,
        name,
        title,
        description,
        badge,
        color,
        effect,
        minScore,
        maxScore,
        unlockTitleId,
        permissions: permissions ? JSON.stringify(permissions) : null,
      },
    })

    return NextResponse.json({ level }, { status: 201 })
  } catch (error) {
    console.error('Failed to create level:', error)
    return NextResponse.json(
      { error: 'Failed to create level' },
      { status: 500 }
    )
  }
}
