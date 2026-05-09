import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'

import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const categoryId = searchParams.get('categoryId') || ''
    const isHot = searchParams.get('isHot')
    const skip = (page - 1) * limit

    const where: Prisma.EncyclopediaArticleWhereInput = {
      reviewStatus: 'approved',
    }
    if (categoryId) where.categoryId = categoryId
    if (isHot !== null) where.isHot = isHot === 'true'

    const [articles, total] = await Promise.all([
      prisma.encyclopediaArticle.findMany({
        where,
        skip,
        take: limit,
        orderBy: { views: 'desc' },
        include: {
          category: {
            select: {
              id: true,
              slug: true,
              title: true,
            },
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
