import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const post = await prisma.communityPost.findUnique({ where: { id } })

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    return NextResponse.json({ post })
  } catch (error) {
    console.error('Failed to fetch community post:', error)
    return NextResponse.json({ error: 'Failed to fetch community post' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const post = await prisma.communityPost.update({
      where: { id },
      data: {
        isHot: typeof body.isHot === 'boolean' ? body.isHot : undefined,
        isHidden: typeof body.isHidden === 'boolean' ? body.isHidden : undefined,
        isOfficial: typeof body.isOfficial === 'boolean' ? body.isOfficial : undefined,
        content: typeof body.content === 'string' ? body.content : undefined,
        reviewStatus: typeof body.reviewStatus === 'string' ? body.reviewStatus : undefined,
        reviewNote: typeof body.reviewNote === 'string' ? body.reviewNote : undefined,
        reviewedAt: typeof body.reviewStatus === 'string' ? new Date() : undefined,
        reviewedBy: typeof body.reviewStatus === 'string' ? request.headers.get('x-admin-username') || 'admin' : undefined,
      },
    })

    return NextResponse.json({ post })
  } catch (error) {
    console.error('Failed to update community post:', error)
    return NextResponse.json({ error: 'Failed to update community post' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.communityPost.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete community post:', error)
    return NextResponse.json({ error: 'Failed to delete community post' }, { status: 500 })
  }
}
