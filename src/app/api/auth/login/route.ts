import { NextRequest, NextResponse } from 'next/server'

import {
  createUserSessionCookie,
  signUserJWT,
  verifyPassword,
} from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { loginSchema } from '@/lib/validators/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const result = loginSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: result.error.flatten() },
        { status: 400 }
      )
    }

    const { username, password } = result.data

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email: username }],
        isActive: true,
      },
      select: {
        id: true,
        username: true,
        email: true,
        password: true,
        avatar: true,
        score: true,
        totalScore: true,
        contributions: true,
        reviews: true,
        collections: true,
        works: true,
        title: true,
      },
    })

    if (!user?.password || !verifyPassword(password, user.password)) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    const token = signUserJWT({
      userId: user.id,
      username: user.username,
      role: 'user',
    })

    const safeUser = {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      score: user.score,
      totalScore: user.totalScore,
      contributions: user.contributions,
      reviews: user.reviews,
      collections: user.collections,
      works: user.works,
      title: user.title,
    }

    return NextResponse.json(
      { success: true, user: safeUser },
      {
        headers: {
          'Set-Cookie': createUserSessionCookie(token),
        },
      }
    )
  } catch (error) {
    console.error('User login error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
