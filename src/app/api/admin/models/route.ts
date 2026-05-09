import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { modelSchema } from '@/lib/validators/model'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const search = searchParams.get('search') || ''
    const manufacturerId = searchParams.get('manufacturerId') || ''
    const status = searchParams.get('status') || ''
    const reviewStatus = searchParams.get('reviewStatus') || ''
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { nameEn: { contains: search } },
        { archiveNumber: { contains: search } },
      ]
    }
    if (manufacturerId) {
      where.manufacturerId = manufacturerId
    }
    if (status) {
      where.status = status
    }
    if (reviewStatus) {
      where.reviewStatus = reviewStatus
    }

    const [models, total] = await Promise.all([
      prisma.model.findMany({
        where,
        skip,
        take: limit,
        orderBy:
          sortBy === 'reviewedAt'
            ? [{ reviewedAt: 'desc' }, { createdAt: 'desc' }]
            : { createdAt: 'desc' },
        include: {
          manufacturer: {
            select: { id: true, name: true },
          },
          armaments: true,
          relatedVariants: true,
        },
      }),
      prisma.model.count({ where }),
    ])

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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const result = modelSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: result.error.flatten() },
        { status: 400 }
      )
    }

    const { manufacturerId, armaments, relatedVariants, ...rest } = result.data
    let archiveNumber = rest.archiveNumber

    if (!archiveNumber) {
      const count = await prisma.model.count()
      archiveNumber = `PMA-${String(count + 1).padStart(6, '0')}`
    }

    const existing = await prisma.model.findUnique({
      where: { archiveNumber },
    })
    if (existing) {
      return NextResponse.json({ error: 'Archive number already exists' }, { status: 409 })
    }

    const model = await prisma.model.create({
      data: {
        ...rest,
        archiveNumber,
        reviewStatus: rest.reviewStatus ?? 'approved',
        reviewedAt: rest.reviewStatus === 'approved' || !rest.reviewStatus ? new Date() : undefined,
        reviewedBy: rest.reviewStatus === 'approved' || !rest.reviewStatus ? request.headers.get('x-admin-username') || 'admin' : undefined,
        manufacturer: manufacturerId ? { connect: { id: manufacturerId } } : undefined,
        armaments: armaments?.length ? { create: armaments } : undefined,
        relatedVariants: relatedVariants?.length ? { create: relatedVariants } : undefined,
      },
      include: {
        manufacturer: true,
        armaments: true,
        relatedVariants: true,
      },
    })

    return NextResponse.json({ model }, { status: 201 })
  } catch (error) {
    console.error('Create model error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
