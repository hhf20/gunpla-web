import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { normalizeTags, parseJsonArray } from '@/lib/works'

const ADMIN_SELECT = {
  id: true,
  title: true,
  description: true,
  category: true,
  tags: true,
  imageUrls: true,
  coverImageUrl: true,
  modelId: true,
  modelName: true,
  authorId: true,
  authorName: true,
  reviewStatus: true,
  reviewNote: true,
  reviewedAt: true,
  reviewedBy: true,
  views: true,
  likes: true,
  isFeatured: true,
  createdAt: true,
  updatedAt: true,
  model: {
    select: {
      id: true,
      name: true,
      brand: true,
      scale: true,
      grade: true,
    },
  },
} as const

function serialize(work: {
  id: string
  title: string
  description: string | null
  category: string
  tags: string | null
  imageUrls: string
  coverImageUrl: string | null
  modelId: string | null
  modelName: string | null
  authorId: string | null
  authorName: string
  reviewStatus: string
  reviewNote: string | null
  reviewedAt: Date | null
  reviewedBy: string | null
  views: number
  likes: number
  isFeatured: boolean
  createdAt: Date
  updatedAt: Date
  model?: {
    id: string
    name: string
    brand: string
    scale: string
    grade: string
  } | null
}) {
  return {
    ...work,
    tags: normalizeTags(work.tags),
    imageUrls: parseJsonArray(work.imageUrls),
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 100)
    const search = searchParams.get('search')?.trim() || ''
    const reviewStatus = searchParams.get('reviewStatus')?.trim() || ''
    const sortBy = searchParams.get('sortBy')?.trim() || 'createdAt'
    const skip = (page - 1) * limit

    const where: {
      reviewStatus?: string
      OR?: Array<Record<string, unknown>>
    } = {}

    if (reviewStatus) {
      where.reviewStatus = reviewStatus
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { authorName: { contains: search } },
        { modelName: { contains: search } },
        { category: { contains: search } },
      ]
    }

    const [works, total] = await Promise.all([
      prisma.work.findMany({
        where,
        skip,
        take: limit,
        orderBy:
          sortBy === 'reviewedAt'
            ? [{ reviewedAt: 'desc' }, { createdAt: 'desc' }]
            : { createdAt: 'desc' },
        select: ADMIN_SELECT,
      }),
      prisma.work.count({ where }),
    ])

    return NextResponse.json({
      works: works.map(serialize),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('List admin works error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
