import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'

import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '50', 10)
    const search = searchParams.get('search') || ''
    const skip = (page - 1) * limit

    const where: Prisma.ManufacturerWhereInput = search
      ? {
          OR: [{ name: { contains: search } }, { nameEn: { contains: search } }],
        }
      : {}

    const [manufacturers, total] = await Promise.all([
      prisma.manufacturer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        select: {
          id: true,
          slug: true,
          name: true,
          nameEn: true,
          country: true,
          logo: true,
          kitCount: true,
        },
      }),
      prisma.manufacturer.count({ where }),
    ])

    return NextResponse.json({
      manufacturers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('List manufacturers error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
