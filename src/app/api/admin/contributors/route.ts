import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'

import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const search = searchParams.get('search') || ''
    const skip = (page - 1) * limit

    const where: Prisma.ContributorWhereInput = search
      ? { username: { contains: search } }
      : {}

    const [contributors, total] = await Promise.all([
      prisma.contributor.findMany({
        where,
        skip,
        take: limit,
        orderBy: { score: 'desc' },
      }),
      prisma.contributor.count({ where }),
    ])

    return NextResponse.json({
      contributors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('List contributors error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const existing = await prisma.contributor.findUnique({
      where: { username: body.username },
    })

    if (existing) {
      return NextResponse.json({ error: 'Username already exists' }, { status: 409 })
    }

    const contributor = await prisma.contributor.create({
      data: {
        username: body.username,
        avatar: body.avatar || null,
        role: body.role || 'contributor',
        score: typeof body.score === 'number' ? body.score : 0,
        rank: typeof body.rank === 'number' ? body.rank : 0,
        contributions: typeof body.contributions === 'number' ? body.contributions : 0,
      },
    })

    return NextResponse.json({ contributor }, { status: 201 })
  } catch (error) {
    console.error('Create contributor error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
