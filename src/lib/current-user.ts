import { cookies } from 'next/headers'

import { prisma } from '@/lib/prisma'
import { USER_COOKIE_NAME, verifyUserJWT } from '@/lib/auth'

export async function getCurrentUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get(USER_COOKIE_NAME)?.value

  if (!token) {
    return null
  }

  const payload = verifyUserJWT(token)
  if (!payload) {
    return null
  }

  return prisma.user.findUnique({
    where: { id: payload.userId },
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
      level: {
        select: {
          name: true,
          badge: true,
          color: true,
          effect: true,
          maxScore: true,
        },
      },
    },
  })
}
