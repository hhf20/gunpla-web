import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'

interface SearchModelResult {
  id: string
  archiveNumber: string
  name: string
  nameEn: string | null
  thumbnail: string | null
  scale: string
  grade: string
  manufacturer: {
    name: string
  } | null
}

interface SearchManufacturerResult {
  id: string
  slug: string
  name: string
  nameEn: string | null
  logo: string | null
  country: string
}

interface SearchEncyclopediaResult {
  id: string
  slug: string
  title: string
  category: {
    title: string
  } | null
}

interface SearchResults {
  models?: SearchModelResult[]
  manufacturers?: SearchManufacturerResult[]
  encyclopedia?: SearchEncyclopediaResult[]
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q') || ''
    const type = searchParams.get('type') || 'all'
    const limit = parseInt(searchParams.get('limit') || '10', 10)

    if (!q.trim()) {
      return NextResponse.json({
        results: [],
        query: q,
      })
    }

    const results: SearchResults = {}

    if (type === 'all' || type === 'models') {
      results.models = await prisma.model.findMany({
        where: {
          reviewStatus: 'approved',
          OR: [
            { name: { contains: q } },
            { nameEn: { contains: q } },
            { archiveNumber: { contains: q } },
            { brand: { contains: q } },
            { series: { contains: q } },
          ],
        },
        take: limit,
        select: {
          id: true,
          archiveNumber: true,
          name: true,
          nameEn: true,
          thumbnail: true,
          scale: true,
          grade: true,
          manufacturer: {
            select: { name: true },
          },
        },
      })
    }

    if (type === 'all' || type === 'manufacturers') {
      results.manufacturers = await prisma.manufacturer.findMany({
        where: {
          OR: [{ name: { contains: q } }, { nameEn: { contains: q } }],
        },
        take: limit,
        select: {
          id: true,
          slug: true,
          name: true,
          nameEn: true,
          logo: true,
          country: true,
        },
      })
    }

    if (type === 'all' || type === 'encyclopedia') {
      results.encyclopedia = await prisma.encyclopediaArticle.findMany({
        where: {
          reviewStatus: 'approved',
          OR: [{ title: { contains: q } }, { content: { contains: q } }],
        },
        take: limit,
        select: {
          id: true,
          slug: true,
          title: true,
          category: {
            select: { title: true },
          },
        },
      })
    }

    return NextResponse.json({
      query: q,
      ...results,
    })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
