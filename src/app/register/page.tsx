import { Suspense } from 'react'

import RegisterClientPage from './page.client'

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-base)]" />}>
      <RegisterClientPage />
    </Suspense>
  )
}
