import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const contributor = await prisma.contributor.findUnique({
      where: { id },
    })

    if (!contributor) {
      return NextResponse.json({ error: 'Contributor not found' }, { status: 404 })
    }

    return NextResponse.json({ contributor })
  } catch (error) {
    console.error('Failed to fetch contributor:', error)
    return NextResponse.json({ error: 'Failed to fetch contributor' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const contributor = await prisma.contributor.update({
      where: { id },
      data: {
        username: typeof body.username === 'string' ? body.username : undefined,
        avatar: typeof body.avatar === 'string' ? body.avatar : undefined,
        role: typeof body.role === 'string' ? body.role : undefined,
        score: typeof body.score === 'number' ? body.score : undefined,
        rank: typeof body.rank === 'number' ? body.rank : undefined,
        contributions: typeof body.contributions === 'number' ? body.contributions : undefined,
      },
    })

    return NextResponse.json({ contributor })
  } catch (error) {
    console.error('Failed to update contributor:', error)
    return NextResponse.json({ error: 'Failed to update contributor' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.contributor.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete contributor:', error)
    return NextResponse.json({ error: 'Failed to delete contributor' }, { status: 500 })
  }
}
