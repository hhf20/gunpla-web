import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { normalizeTags, parseJsonArray } from '@/lib/works'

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
}) {
  return {
    ...work,
    tags: normalizeTags(work.tags),
    imageUrls: parseJsonArray(work.imageUrls),
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const work = await prisma.work.findUnique({
      where: { id },
    })

    if (!work) {
      return NextResponse.json({ error: 'Work not found' }, { status: 404 })
    }

    return NextResponse.json({ work: serialize(work) })
  } catch (error) {
    console.error('Fetch admin work error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await prisma.work.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Work not found' }, { status: 404 })
    }

    const reviewStatus =
      typeof body.reviewStatus === 'string' && ['pending', 'approved', 'rejected'].includes(body.reviewStatus)
        ? body.reviewStatus
        : undefined

    const work = await prisma.work.update({
      where: { id },
      data: {
        reviewStatus,
        reviewNote: typeof body.reviewNote === 'string' ? body.reviewNote : undefined,
        isFeatured: typeof body.isFeatured === 'boolean' ? body.isFeatured : undefined,
        reviewedAt: reviewStatus ? new Date() : undefined,
        reviewedBy: reviewStatus ? request.headers.get('x-admin-username') || 'admin' : undefined,
      },
    })

    return NextResponse.json({ work: serialize(work) })
  } catch (error) {
    console.error('Update admin work error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.work.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete admin work error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
