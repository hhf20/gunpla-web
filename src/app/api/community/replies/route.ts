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
    const { postId, content } = body

    if (!postId) {
      return NextResponse.json({ error: 'Post id is required' }, { status: 400 })
    }
    if (!content?.trim()) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    const post = await prisma.communityPost.findUnique({
      where: { id: postId },
      select: { id: true, reviewStatus: true, isHidden: true },
    })

    if (!post || post.reviewStatus !== 'approved' || post.isHidden) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    const reply = await prisma.communityReply.create({
      data: {
        postId,
        authorName: currentUser.username,
        content: content.trim(),
      },
    })

    await prisma.communityPost.update({
      where: { id: postId },
      data: { comments: { increment: 1 } },
    })

    return NextResponse.json({ reply }, { status: 201 })
  } catch (error) {
    console.error('Create reply error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const postId = searchParams.get('postId')

    if (!postId) {
      return NextResponse.json({ error: 'Post id is required' }, { status: 400 })
    }

    const replies = await prisma.communityReply.findMany({
      where: { postId },
      orderBy: { createdAt: 'asc' },
    })

    return NextResponse.json({ replies })
  } catch (error) {
    console.error('List replies error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
