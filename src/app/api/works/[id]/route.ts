import { NextRequest, NextResponse } from 'next/server'

import { getCurrentUser } from '@/lib/current-user'
import { prisma } from '@/lib/prisma'
import { normalizeTags, parseJsonArray } from '@/lib/works'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const currentUser = await getCurrentUser()

    const work = await prisma.work.findUnique({
      where: { id },
      include: {
        model: {
          select: {
            id: true,
            name: true,
            brand: true,
            scale: true,
            grade: true,
            series: true,
          },
        },
      },
    })

    if (!work || (work.reviewStatus !== 'approved' && work.authorId !== currentUser?.id)) {
      return NextResponse.json({ error: 'Work not found' }, { status: 404 })
    }

    const shouldIncrementViews = work.reviewStatus === 'approved'

    if (shouldIncrementViews) {
      await prisma.work.update({
        where: { id },
        data: {
          views: { increment: 1 },
        },
      })
    }

    return NextResponse.json({
      work: {
        ...work,
        viewerIsOwner: work.authorId === currentUser?.id,
        views: shouldIncrementViews ? work.views + 1 : work.views,
        tags: normalizeTags(work.tags),
        imageUrls: parseJsonArray(work.imageUrls),
      },
    })
  } catch (error) {
    console.error('Get work detail error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
