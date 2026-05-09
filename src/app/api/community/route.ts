import { NextRequest, NextResponse } from 'next/server'

import { getCurrentUser } from '@/lib/current-user'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser()
    if (!currentUser) {
      return NextResponse.json({ error: 'Please login first' }, { status: 401 })
    }

    const body = await request.json()
    const content = typeof body.content === 'string' ? body.content.trim() : ''
    const modelName = typeof body.modelName === 'string' ? body.modelName.trim() : ''
    const imageUrls = Array.isArray(body.imageUrls)
      ? body.imageUrls.filter(
          (item: unknown): item is string =>
            typeof item === 'string' && item.trim().length > 0
        )
      : []

    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }
    if (imageUrls.length > 6) {
      return NextResponse.json(
        { error: 'A maximum of 6 images is allowed' },
        { status: 400 }
      )
    }

    const post = await prisma.communityPost.create({
      data: {
        authorName: currentUser.username,
        authorRole: currentUser.title || currentUser.level?.name || '社区用户',
        authorRank: currentUser.totalScore || currentUser.score || 0,
        content,
        images: imageUrls.length ? JSON.stringify(imageUrls) : null,
        modelName: modelName || null,
        reviewStatus: 'pending',
        likes: 0,
        comments: 0,
        shares: 0,
      },
    })

    return NextResponse.json({ post }, { status: 201 })
  } catch (error) {
    console.error('Create community post error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const isHot = searchParams.get('isHot')
    const isOfficial = searchParams.get('isOfficial')
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {
      isHidden: false,
      reviewStatus: 'approved',
    }

    if (isHot !== null) {
      where.isHot = isHot === 'true'
    }
    if (isOfficial !== null) {
      where.isOfficial = isOfficial === 'true'
    }

    const [posts, total] = await Promise.all([
      prisma.communityPost.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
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
    console.error('List community posts error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
