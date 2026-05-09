import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const level = await prisma.userLevel.findUnique({
      where: { id },
      include: {
        unlockTitle: {
          select: {
            id: true,
            name: true,
            badge: true,
          },
        },
      },
    })

    if (!level) {
      return NextResponse.json({ error: 'Level not found' }, { status: 404 })
    }

    return NextResponse.json({ level })
  } catch (error) {
    console.error('Failed to fetch level:', error)
    return NextResponse.json({ error: 'Failed to fetch level' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const level = await prisma.userLevel.update({
      where: { id },
      data: {
        order: typeof body.order === 'number' ? body.order : undefined,
        name: typeof body.name === 'string' ? body.name : undefined,
        title: typeof body.title === 'string' ? body.title : undefined,
        description: typeof body.description === 'string' ? body.description : undefined,
        badge: typeof body.badge === 'string' ? body.badge : undefined,
        color: typeof body.color === 'string' ? body.color : undefined,
        effect: body.effect === null || typeof body.effect === 'string' ? body.effect : undefined,
        minScore: typeof body.minScore === 'number' ? body.minScore : undefined,
        maxScore: body.maxScore === null || typeof body.maxScore === 'number' ? body.maxScore : undefined,
        isActive: typeof body.isActive === 'boolean' ? body.isActive : undefined,
      },
    })

    return NextResponse.json({ level })
  } catch (error) {
    console.error('Failed to update level:', error)
    return NextResponse.json({ error: 'Failed to update level' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    await prisma.user.updateMany({
      where: { levelId: id },
      data: { levelId: null },
    })

    await prisma.userLevel.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete level:', error)
    return NextResponse.json({ error: 'Failed to delete level' }, { status: 500 })
  }
}
