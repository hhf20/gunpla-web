import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'

import { prisma } from '@/lib/prisma'
import { manufacturerSchema } from '@/lib/validators/manufacturer'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const search = searchParams.get('search') || ''
    const skip = (page - 1) * limit

    const where: Prisma.ManufacturerWhereInput = search
      ? {
          OR: [
            { name: { contains: search } },
            { nameEn: { contains: search } },
            { slug: { contains: search } },
          ],
        }
      : {}

    const [manufacturers, total] = await Promise.all([
      prisma.manufacturer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: { models: true },
          },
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const result = manufacturerSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: result.error.flatten() },
        { status: 400 }
      )
    }

    const data = result.data
    const existing = await prisma.manufacturer.findUnique({
      where: { slug: data.slug },
    })

    if (existing) {
      return NextResponse.json({ error: 'Slug already exists' }, { status: 409 })
    }

    const manufacturer = await prisma.manufacturer.create({
      data,
    })

    return NextResponse.json({ manufacturer }, { status: 201 })
  } catch (error) {
    console.error('Create manufacturer error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
