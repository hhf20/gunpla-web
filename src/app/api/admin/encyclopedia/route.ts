import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'

import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const categoryId = searchParams.get('categoryId') || ''
    const reviewStatus = searchParams.get('reviewStatus') || ''
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const skip = (page - 1) * limit

    const where: Prisma.EncyclopediaArticleWhereInput = {}
    if (categoryId) where.categoryId = categoryId
    if (reviewStatus) where.reviewStatus = reviewStatus

    const [articles, total] = await Promise.all([
      prisma.encyclopediaArticle.findMany({
        where,
        skip,
        take: limit,
        orderBy:
          sortBy === 'reviewedAt'
            ? [{ reviewedAt: 'desc' }, { createdAt: 'desc' }]
            : { createdAt: 'desc' },
        include: {
          category: {
            select: { id: true, title: true },
          },
        },
      }),
      prisma.encyclopediaArticle.count({ where }),
    ])

    return NextResponse.json({
      articles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('List encyclopedia articles error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const article = await prisma.encyclopediaArticle.create({
      data: {
        ...body,
        subtitle: body.subtitle ?? null,
        summary: body.summary ?? null,
        coverImage: body.coverImage ?? null,
        tags: body.tags ?? null,
        type: body.type ?? null,
        reviewStatus: body.reviewStatus || 'approved',
        reviewedAt: body.reviewStatus === 'pending' ? null : new Date(),
        reviewedBy:
          body.reviewStatus === 'pending'
            ? null
            : request.headers.get('x-admin-username') || 'admin',
      },
      include: {
        category: true,
      },
    })

    return NextResponse.json({ article }, { status: 201 })
  } catch (error) {
    console.error('Create encyclopedia article error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
