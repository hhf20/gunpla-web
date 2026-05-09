'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { RefreshCw, Home, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const router = useRouter()

  useEffect(() => {
    // Log error to monitoring service
    console.error('Application error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* Error Illustration */}
        <div className="relative mb-8">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/30 flex items-center justify-center mx-auto backdrop-blur-sm">
            <AlertTriangle className="h-12 w-12 text-red-400" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-white mb-3">出错了</h1>
        <p className="text-slate-400 mb-2">
          抱歉，应用程序遇到了问题。
        </p>
        
        {error.digest && (
          <p className="text-[10px] text-slate-600 mb-6 font-mono">
            错误代码: {error.digest}
          </p>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            variant="outline"
            onClick={() => reset()}
            className="w-full sm:w-auto"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            重试
          </Button>
          <Button
            onClick={() => router.push('/')}
            className="w-full sm:w-auto bg-[var(--accent2)] hover:bg-[var(--accent2)]/90"
          >
            <Home className="h-4 w-4 mr-2" />
            返回首页
          </Button>
        </div>

        {/* Support */}
        <div className="mt-12 pt-8 border-t border-[var(--border)]">
          <p className="text-xs text-slate-500 mb-2">问题持续存在？</p>
          <a
            href="/community"
            className="text-xs text-[var(--accent2)] hover:underline"
          >
            联系社区支持 →
          </a>
        </div>
      </div>
    </div>
  )
}
