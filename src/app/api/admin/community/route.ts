import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const isHidden = searchParams.get('isHidden')
    const isOfficial = searchParams.get('isOfficial')
    const reviewStatus = searchParams.get('reviewStatus') || ''
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}
    if (isHidden !== null) where.isHidden = isHidden === 'true'
    if (isOfficial !== null) where.isOfficial = isOfficial === 'true'
    if (reviewStatus) where.reviewStatus = reviewStatus

    const [posts, total] = await Promise.all([
      prisma.communityPost.findMany({
        where,
        skip,
        take: limit,
        orderBy:
          sortBy === 'reviewedAt'
            ? [{ reviewedAt: 'desc' }, { createdAt: 'desc' }]
            : { createdAt: 'desc' },
      }),
      prisma.communityPost.count({ where }),
    ])

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('List admin community posts error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const post = await prisma.communityPost.create({
      data: {
        ...body,
        isOfficial: true,
        reviewStatus: 'approved',
      },
    })

    return NextResponse.json({ post }, { status: 201 })
  } catch (error) {
    console.error('Create admin community post error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
