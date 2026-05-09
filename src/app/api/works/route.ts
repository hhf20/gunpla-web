import { NextRequest, NextResponse } from 'next/server'

import { getCurrentUser } from '@/lib/current-user'
import { prisma } from '@/lib/prisma'
import { normalizeTags, parseJsonArray, stringifyStringArray, WORK_CATEGORIES } from '@/lib/works'

const PUBLIC_SELECT = {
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

function toWorkPayload(work: {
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
    const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 50)
    const search = searchParams.get('search')?.trim() || ''
    const category = searchParams.get('category')?.trim() || ''
    const sortBy = searchParams.get('sortBy') || 'newest'
    const skip = (page - 1) * limit

    const where: {
      reviewStatus: string
      category?: string
      OR?: Array<Record<string, unknown>>
    } = {
      reviewStatus: 'approved',
    }

    if (category && WORK_CATEGORIES.includes(category as (typeof WORK_CATEGORIES)[number])) {
      where.category = category
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { authorName: { contains: search } },
        { modelName: { contains: search } },
        { tags: { contains: search } },
      ]
    }

    const orderBy =
      sortBy === 'most_viewed'
        ? { views: 'desc' as const }
        : sortBy === 'most_liked'
          ? { likes: 'desc' as const }
          : { createdAt: 'desc' as const }

    const [works, total] = await Promise.all([
      prisma.work.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        select: PUBLIC_SELECT,
      }),
      prisma.work.count({ where }),
    ])

    return NextResponse.json({
      works: works.map(toWorkPayload),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('List works error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser()
    if (!currentUser) {
      return NextResponse.json({ error: 'Please login first' }, { status: 401 })
    }

    const body = await request.json()
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const category = typeof body.category === 'string' ? body.category.trim() : ''
    const description = typeof body.description === 'string' ? body.description.trim() : ''
    const modelId = typeof body.modelId === 'string' ? body.modelId.trim() : ''
    const imageUrls = Array.isArray(body.imageUrls) ? body.imageUrls.filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0) : []
    const coverIndex = typeof body.coverIndex === 'number' ? body.coverIndex : 0
    const tags = normalizeTags(body.tags)

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }
    if (!category || !WORK_CATEGORIES.includes(category as (typeof WORK_CATEGORIES)[number])) {
      return NextResponse.json({ error: 'Category is invalid' }, { status: 400 })
    }
    if (imageUrls.length === 0) {
      return NextResponse.json({ error: 'At least one image is required' }, { status: 400 })
    }

    let modelName: string | null = null
    let normalizedModelId: string | null = null

    if (modelId) {
      const model = await prisma.model.findUnique({
        where: { id: modelId },
        select: { id: true, name: true },
      })
      if (!model) {
        return NextResponse.json({ error: 'Model not found' }, { status: 404 })
      }
      normalizedModelId = model.id
      modelName = model.name
    }

    const work = await prisma.work.create({
      data: {
        title,
        description: description || null,
        category,
        tags: tags.length ? stringifyStringArray(tags) : null,
        imageUrls: stringifyStringArray(imageUrls),
        coverImageUrl: imageUrls[Math.min(Math.max(coverIndex, 0), imageUrls.length - 1)] ?? imageUrls[0],
        modelId: normalizedModelId,
        modelName,
        authorId: currentUser.id,
        authorName: currentUser.username,
        reviewStatus: 'pending',
      },
      select: PUBLIC_SELECT,
    })

    await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        works: { increment: 1 },
        contributions: { increment: 1 },
      },
    })

    return NextResponse.json({ work: toWorkPayload(work) }, { status: 201 })
  } catch (error) {
    console.error('Create work error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
