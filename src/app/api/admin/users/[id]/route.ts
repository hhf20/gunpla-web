import { NextRequest, NextResponse } from 'next/server'

import { getCurrentAdmin } from '@/lib/current-admin'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { id } = await params
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        score: true,
        totalScore: true,
        contributions: true,
        reviews: true,
        collections: true,
        works: true,
        title: true,
        isActive: true,
        isAdmin: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()

    const user = await prisma.user.update({
      where: { id },
      data: {
        title: typeof body.title === 'string' ? body.title : undefined,
        isActive: typeof body.isActive === 'boolean' ? body.isActive : undefined,
        isAdmin: typeof body.isAdmin === 'boolean' ? body.isAdmin : undefined,
      },
      select: {
        id: true,
        username: true,
        email: true,
        title: true,
        isActive: true,
        isAdmin: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
