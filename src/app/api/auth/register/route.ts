import { NextRequest, NextResponse } from 'next/server'

import {
  createUserSessionCookie,
  hashPassword,
  signUserJWT,
} from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { registerSchema } from '@/lib/validators/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const result = registerSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: result.error.flatten() },
        { status: 400 }
      )
    }

    const { username, email, password } = result.data

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
      select: { id: true, username: true, email: true },
    })

    if (existing) {
      const field = existing.username === username ? 'username' : 'email'
      return NextResponse.json(
        { error: `${field} already exists` },
        { status: 409 }
      )
    }

    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashPassword(password),
        isActive: true,
      },
      select: {
        id: true,
        username: true,
        email: true,
        score: true,
        totalScore: true,
        contributions: true,
        reviews: true,
        collections: true,
        works: true,
        title: true,
      },
    })

    const token = signUserJWT({
      userId: user.id,
      username: user.username,
      role: 'user',
    })

    return NextResponse.json(
      { success: true, user },
      {
        status: 201,
        headers: {
          'Set-Cookie': createUserSessionCookie(token),
        },
      }
    )
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
