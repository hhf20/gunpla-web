import type { Metadata } from 'next'

import AppChrome from '@/components/layout/AppChrome'
import './globals.css'

export const metadata: Metadata = {
  title: 'PMA - 社区共建的模型资料库',
  description: '收录模型档案、制造商、作品与百科内容的社区模型站点。',
  keywords: ['模型', '高达模型', '拼装模型', '模型资料库', 'Bandai', 'Tamiya'],
  authors: [{ name: 'PMA 社区' }],
  openGraph: {
    title: 'PMA - 社区共建的模型资料库',
    description: '收录模型档案、制造商、作品与百科内容的社区模型站点。',
    type: 'website',
    locale: 'zh_CN',
    siteName: 'PMA',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PMA - 社区共建的模型资料库',
    description: '收录模型档案、制造商、作品与百科内容的社区模型站点。',
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: 'https://jinzangjiao.com',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-CN" className="font-sans">
      <body>
        <AppChrome>{children}</AppChrome>
      </body>
    </html>
  )
}
