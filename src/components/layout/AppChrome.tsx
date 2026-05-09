'use client'

import { usePathname } from 'next/navigation'

import Navbar from '@/components/layout/Navbar'

export default function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdminRoute =
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/dashboard' ||
    pathname.startsWith('/dashboard/')

  return (
    <>
      {isAdminRoute ? null : <Navbar />}
      {children}
    </>
  )
}
