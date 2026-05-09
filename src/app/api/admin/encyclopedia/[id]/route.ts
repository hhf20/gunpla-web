import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const article = await prisma.encyclopediaArticle.findUnique({
      where: { id },
      include: {
        category: {
          select: { id: true, slug: true, title: true },
        },
      },
    })

    if (!article) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 })
    }

    return NextResponse.json({ article })
  } catch (error) {
    console.error('Failed to fetch encyclopedia article:', error)
    return NextResponse.json({ error: 'Failed to fetch encyclopedia article' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const article = await prisma.encyclopediaArticle.update({
      where: { id },
      data: {
        title: body.title,
        slug: body.slug,
        subtitle: body.subtitle ?? null,
        content: body.content ?? '',
        summary: body.summary ?? null,
        coverImage: body.coverImage ?? null,
        tags: body.tags ?? null,
        type: body.type ?? null,
        categoryId: body.categoryId,
        views: typeof body.views === 'number' ? body.views : undefined,
        rating: typeof body.rating === 'number' ? body.rating : undefined,
        isHot: typeof body.isHot === 'boolean' ? body.isHot : undefined,
        author: body.author ?? undefined,
        reviewStatus: typeof body.reviewStatus === 'string' ? body.reviewStatus : undefined,
        reviewNote: typeof body.reviewNote === 'string' ? body.reviewNote : undefined,
        reviewedAt: typeof body.reviewStatus === 'string' ? new Date() : undefined,
        reviewedBy: typeof body.reviewStatus === 'string' ? request.headers.get('x-admin-username') || 'admin' : undefined,
      },
      include: {
        category: true,
      },
    })

    return NextResponse.json({ article })
  } catch (error) {
    console.error('Failed to update encyclopedia article:', error)
    return NextResponse.json({ error: 'Failed to update encyclopedia article' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.encyclopediaArticle.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete encyclopedia article:', error)
    return NextResponse.json({ error: 'Failed to delete encyclopedia article' }, { status: 500 })
  }
}
