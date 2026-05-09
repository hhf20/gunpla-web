'use client'

import { useEffect, useRef, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FadeInProps {
  children: ReactNode
  delay?: number
  direction?: 'up' | 'down' | 'right' | 'none'
  className?: string
  once?: boolean
}

export function FadeIn({
  children,
  delay = 0,
  direction = 'up',
  className,
  once = true,
}: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.animationPlayState = 'running'
          el.classList.add('is-visible')
          if (once) observer.unobserve(el)
        } else if (!once) {
          el.style.animationPlayState = 'paused'
          el.classList.remove('is-visible')
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [once])

  const animClass = {
    up: 'animate-fade-in-up',
    down: 'animate-fade-in-down',
    right: 'animate-slide-in-right',
    none: 'animate-fade-in',
  }[direction]

  return (
    <div
      ref={ref}
      className={cn(animClass, className)}
      style={{
        animationDelay: `${delay}ms`,
        animationPlayState: 'paused',
        opacity: 0,
      }}
    >
      {children}
    </div>
  )
}
