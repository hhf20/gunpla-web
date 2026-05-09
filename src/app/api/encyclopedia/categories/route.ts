import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/encyclopedia/categories - 获取所有百科分类（含文章数量）
export async function GET() {
  try {
    const categories = await prisma.encyclopediaCategory.findMany({
      orderBy: { order: 'asc' },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        icon: true,
        order: true,
        createdAt: true,
        updatedAt: true,
        articles: {
          where: {
            reviewStatus: 'approved',
          },
          select: {
            id: true,
          },
        },
      },
    })

    return NextResponse.json({
      categories: categories.map((category) => ({
        ...category,
        _count: {
          articles: category.articles.length,
        },
      })),
    })
  } catch (error) {
    console.error('List encyclopedia categories error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
