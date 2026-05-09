import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'

import { prisma } from '@/lib/prisma'

function isDemoModel(model: { name: string; archiveNumber: string | null }) {
  const name = model.name.toLowerCase()
  const archiveNumber = model.archiveNumber?.toLowerCase() ?? ''
  return name.includes('test') || archiveNumber.includes('test')
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const search = searchParams.get('search') || ''
    const brand = searchParams.get('brand') || ''
    const manufacturerId = searchParams.get('manufacturerId') || ''
    const series = searchParams.get('series') || ''
    const grade = searchParams.get('grade') || ''
    const scale = searchParams.get('scale') || ''
    const year = searchParams.get('year') || ''
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc'
    const featured = searchParams.get('featured')
    const editorPick = searchParams.get('editorPick')
    const skip = (page - 1) * limit

    const where: Prisma.ModelWhereInput = {
      reviewStatus: 'approved',
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { nameEn: { contains: search } },
        { archiveNumber: { contains: search } },
        { brand: { contains: search } },
      ]
    }

    if (brand) where.brand = brand
    if (manufacturerId) where.manufacturerId = manufacturerId
    if (series) where.series = series
    if (grade) where.grade = grade
    if (scale) where.scale = scale
    if (year) where.releaseYear = parseInt(year, 10)
    if (featured !== null) where.isFeatured = featured === 'true'
    if (editorPick !== null) where.editorPick = editorPick === 'true'

    const orderBy: Prisma.ModelOrderByWithRelationInput = {
      [sortBy]: sortOrder,
    } as Prisma.ModelOrderByWithRelationInput

    const rawModels = await prisma.model.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      select: {
        id: true,
        archiveNumber: true,
        name: true,
        nameEn: true,
        brand: true,
        scale: true,
        grade: true,
        series: true,
        releaseYear: true,
        thumbnail: true,
        rating: true,
        ratingCount: true,
        originalPriceJPY: true,
        releasePrice: true,
        isFeatured: true,
        editorPick: true,
        isLegendary: true,
        status: true,
        manufacturer: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    })

    const models = rawModels.filter((model) =>
      !isDemoModel({ name: model.name, archiveNumber: model.archiveNumber })
    )

    const total = await prisma.model.count({ where })

    return NextResponse.json({
      models,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('List models error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
