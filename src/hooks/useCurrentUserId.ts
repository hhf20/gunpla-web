'use client'

import { useEffect, useState } from 'react'

export function useCurrentUserId() {
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadCurrentUser() {
      try {
        const response = await fetch('/api/auth/me', {
          cache: 'no-store',
        })

        if (!response.ok) {
          return
        }

        const data = await response.json()
        if (!cancelled) {
          setUserId(data.user?.id ?? null)
        }
      } catch {
        if (!cancelled) {
          setUserId(null)
        }
      }
    }

    void loadCurrentUser()

    return () => {
      cancelled = true
    }
  }, [])

  return userId
}
