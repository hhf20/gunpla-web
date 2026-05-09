import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const title = await prisma.userTitle.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            unlockedBy: true,
            levels: true,
          },
        },
      },
    })

    if (!title) {
      return NextResponse.json({ error: 'Title not found' }, { status: 404 })
    }

    return NextResponse.json({
      title: {
        ...title,
        unlockedByCount: title._count.unlockedBy,
        levelCount: title._count.levels,
      },
    })
  } catch (error) {
    console.error('Failed to fetch title:', error)
    return NextResponse.json({ error: 'Failed to fetch title' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const title = await prisma.userTitle.update({
      where: { id },
      data: {
        name: body.name,
        description: body.description || null,
        badge: body.badge,
        color: body.color,
        rarity: body.rarity,
        condition: body.condition || null,
        autoUnlock: Boolean(body.autoUnlock),
        unlockScore: body.autoUnlock ? body.unlockScore : null,
        isActive: typeof body.isActive === 'boolean' ? body.isActive : undefined,
      },
    })

    return NextResponse.json({ title })
  } catch (error) {
    console.error('Failed to update title:', error)
    return NextResponse.json({ error: 'Failed to update title' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    await prisma.userUnlockedTitle.deleteMany({
      where: { titleId: id },
    })

    await prisma.userLevel.updateMany({
      where: { unlockTitleId: id },
      data: { unlockTitleId: null },
    })

    await prisma.userTitle.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete title:', error)
    return NextResponse.json({ error: 'Failed to delete title' }, { status: 500 })
  }
}
