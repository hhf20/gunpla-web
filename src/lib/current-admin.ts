import { cookies } from 'next/headers'

import { ADMIN_COOKIE_NAME, verifyJWT } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function getCurrentAdmin() {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value

  if (!token) {
    return null
  }

  const payload = verifyJWT(token)
  if (!payload) {
    return null
  }

  return prisma.adminUser.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      role: true,
    },
  })
}
