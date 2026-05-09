import { NextRequest, NextResponse } from 'next/server'

import { getCurrentUser } from '@/lib/current-user'
import { prisma } from '@/lib/prisma'

const typeLabel: Record<string, string> = {
  tutorial: '制作教程',
  review: '产品评测',
  news: '新闻资讯',
  history: '历史科普',
}

const categorySlugMap: Record<string, string> = {
  tutorial: 'techniques',
  review: 'basics',
  news: 'history',
  history: 'history',
}

function slugify(input: string) {
  return (
    input
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || `article-${Date.now()}`
  )
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser()
    if (!currentUser) {
      return NextResponse.json({ error: 'Please login first' }, { status: 401 })
    }

    const body = await request.json()
    const type = typeof body.type === 'string' ? body.type : 'tutorial'
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim() : ''
    const content = typeof body.content === 'string' ? body.content.trim() : ''
    const tags = typeof body.tags === 'string' ? body.tags.trim() : ''
    const coverImage = typeof body.coverImage === 'string' ? body.coverImage : ''

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }
    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    const category = await prisma.encyclopediaCategory.findUnique({
      where: { slug: categorySlugMap[type] || 'basics' },
      select: { id: true },
    })

    if (!category) {
      return NextResponse.json({ error: 'Article category is not configured' }, { status: 500 })
    }

    const baseSlug = slugify(title)
    let slug = baseSlug
    let suffix = 1

    while (await prisma.encyclopediaArticle.findUnique({ where: { slug }, select: { id: true } })) {
      suffix += 1
      slug = `${baseSlug}-${suffix}`
    }

    const article = await prisma.encyclopediaArticle.create({
      data: {
        slug,
        categoryId: category.id,
        title,
        subtitle: subtitle || null,
        content,
        summary: subtitle || content.slice(0, 140),
        coverImage: coverImage || null,
        tags: tags || null,
        type: typeLabel[type] || type || '未分类',
        author: currentUser.username,
        authorId: currentUser.id,
        reviewStatus: 'pending',
      },
    })

    await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        contributions: { increment: 1 },
      },
    })

    return NextResponse.json({ success: true, articleId: article.id }, { status: 201 })
  } catch (error) {
    console.error('Submit article error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
