import { NextResponse } from 'next/server'

import { createUserLogoutCookie } from '@/lib/auth'

export async function POST() {
  return NextResponse.json(
    { success: true },
    {
      headers: {
        'Set-Cookie': createUserLogoutCookie(),
      },
    }
  )
}
