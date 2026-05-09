'use client'

import Link from 'next/link'
import { Download, FileText, Video, ExternalLink, BookOpen, Wrench, Palette, ChevronRight, Star, Clock } from 'lucide-react'

const resourceCategories = [
  {
    id: 'downloads',
    title: '下载资源',
    icon: Download,
    description: '说明书、水贴图纸、配色指南等',
    items: [
      { id: '1', title: '万代 HG 通用说明模板', type: 'PDF', size: '2.3 MB', downloads: 3456, rating: 4.8 },
      { id: '2', title: 'MG 独角兽高达水贴位置图', type: 'PDF', size: '1.8 MB', downloads: 2890, rating: 4.9 },
      { id: '3', title: '高达配色参考指南 v2.0', type: 'PDF', size: '5.2 MB', downloads: 5678, rating: 4.7 },
      { id: '4', title: '模型打磨工具对比表', type: 'XLSX', size: '156 KB', downloads: 1234, rating: 4.5 },
    ],
  },
  {
    id: 'tutorials',
    title: '视频教程',
    icon: Video,
    description: '精选制作教程与评测视频',
    items: [
      { id: '5', title: '新手入门：第一台高达模型', duration: '45:20', views: 23456, author: '模型实验室' },
      { id: '6', title: '喷涂基础：从 primer 到面漆', duration: '32:15', views: 18765, author: '喷涂达人' },
      { id: '7', title: '水贴技巧：减少气泡与银边', duration: '18:30', views: 15678, author: '细节控' },
      { id: '8', title: '旧化技法：战损效果制作', duration: '28:45', views: 12345, author: '战损大师' },
    ],
  },
  {
    id: 'tools',
    title: '工具推荐',
    icon: Wrench,
    description: '选购指南与工具评测',
    items: [
      { id: '9', title: '2024 最佳剪钳排行', type: '文章', readTime: '8 分钟', views: 45678 },
      { id: '10', title: '喷笔选购完整指南', type: '文章', readTime: '15 分钟', views: 34567 },
      { id: '11', title: '打磨工具对比评测', type: '视频', readTime: '12 分钟', views: 23456 },
      { id: '12', title: '工作台收纳方案推荐', type: '文章', readTime: '6 分钟', views: 18765 },
    ],
  },
  {
    id: 'paint',
    title: '漆料资料',
    icon: Palette,
    description: '颜色配方、品牌对照与使用技巧',
    items: [
      { id: '13', title: '田宫 / 郡士 / AV 漆色对照表', type: 'PDF', size: '1.2 MB', downloads: 8901 },
      { id: '14', title: '高达经典配色方案', type: '文章', readTime: '10 分钟', views: 34567 },
      { id: '15', title: '金属漆使用技巧', type: '视频', readTime: '18 分钟', views: 23456 },
      { id: '16', title: '调色公式速查表', type: 'PDF', size: '856 KB', downloads: 6789 },
    ],
  },
]

const externalSites = [
  { name: 'Hobby Search', url: 'https://www.1999.co.jp/eng', desc: '日本模型商品数据库', icon: ExternalLink },
  { name: 'Scalemates', url: 'https://www.scalemates.com', desc: '全球模型资料数据库', icon: ExternalLink },
  { name: 'Gundam Wiki', url: 'https://gundam.fandom.com', desc: '高达系列百科', icon: BookOpen },
  { name: 'Newtype HQ', url: 'https://newtypehq.com', desc: '模型评测与新品资讯', icon: Star },
]

function DownloadCard({ item }: { item: (typeof resourceCategories)[number]['items'][number] }) {
  return (
    <div className="group flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4 transition-all hover:border-white/20">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent2)]/10">
          <FileText size={18} className="text-[var(--accent2)]" />
        </div>
        <div>
          <h4 className="text-sm font-medium text-white transition-colors group-hover:text-[var(--accent2)]">
            {item.title}
          </h4>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
            {'type' in item && <span className="rounded bg-white/[0.04] px-1.5 py-0.5">{item.type}</span>}
            {'size' in item && <span>{item.size}</span>}
            {'duration' in item && (
              <span className="flex items-center gap-1">
                <Clock size={10} />
                {item.duration}
              </span>
            )}
            {'readTime' in item && (
              <span className="flex items-center gap-1">
                <Clock size={10} />
                {item.readTime}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right text-xs text-slate-500">
          {'downloads' in item && item.downloads !== undefined && <div>{item.downloads.toLocaleString()} 下载</div>}
          {'views' in item && item.views !== undefined && <div>{item.views.toLocaleString()} 浏览</div>}
          {'rating' in item && item.rating !== undefined && (
            <div className="flex items-center gap-1 text-yellow-500">
              <Star size={10} fill="currentColor" />
              {item.rating}
            </div>
          )}
        </div>
        <button className="rounded-lg bg-[var(--accent2)]/10 p-2 text-[var(--accent2)] transition-colors hover:bg-[var(--accent2)] hover:text-white">
          <Download size={16} />
        </button>
      </div>
    </div>
  )
}

interface VideoItem {
  id: string
  title: string
  duration: string
  views: number
  author: string
}

function VideoCard({ item }: { item: VideoItem }) {
  return (
    <div className="group overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)] transition-all hover:border-white/20">
      <div className="relative flex aspect-video items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
        <Video size={32} className="text-slate-600" />
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent2)]">
            <div className="ml-1 h-0 w-0 border-b-[6px] border-l-[10px] border-t-[6px] border-b-transparent border-l-white border-t-transparent" />
          </div>
        </div>
        <span className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-0.5 text-[10px] text-white">{item.duration}</span>
      </div>
      <div className="p-4">
        <h4 className="line-clamp-1 text-sm font-medium text-white transition-colors group-hover:text-[var(--accent2)]">
          {item.title}
        </h4>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span>{item.author}</span>
          <span>{item.views.toLocaleString()} 观看</span>
        </div>
      </div>
    </div>
  )
}

export default function ResourcesPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <section className="border-b border-[var(--border)] bg-[var(--bg-card)]/30">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="mb-3 text-2xl font-bold text-white">资源中心</h1>
            <p className="text-sm text-slate-500">
              汇集模型制作相关的下载资源、教程视频、工具推荐和外部参考资料。
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <section className="mb-12">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent2)]/10">
              <Download size={24} className="text-[var(--accent2)]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">下载资源</h2>
              <p className="text-xs text-slate-500">说明书、图纸、配色指南等文档资料</p>
            </div>
            <Link href="/resources/downloads" className="ml-auto flex items-center gap-1 text-xs text-[var(--accent2)] hover:underline">
              查看全部
              <ChevronRight size={12} />
            </Link>
          </div>
          <div className="grid gap-3">
            {resourceCategories[0].items.map((item) => (
              <DownloadCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        <section className="mb-12">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent2)]/10">
              <Video size={24} className="text-[var(--accent2)]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">视频教程</h2>
              <p className="text-xs text-slate-500">精选制作教程与技法演示</p>
            </div>
            <Link href="/resources/videos" className="ml-auto flex items-center gap-1 text-xs text-[var(--accent2)] hover:underline">
              查看全部
              <ChevronRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {(resourceCategories[1].items as VideoItem[]).map((item) => (
              <VideoCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <section>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent2)]/10">
                <Wrench size={20} className="text-[var(--accent2)]" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">工具推荐</h2>
                <p className="text-xs text-slate-500">选购指南与工具评测</p>
              </div>
            </div>
            <div className="space-y-3">
              {resourceCategories[2].items.map((item) => (
                <DownloadCard key={item.id} item={item} />
              ))}
            </div>
          </section>

          <section>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent2)]/10">
                <Palette size={20} className="text-[var(--accent2)]" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">漆料资料</h2>
                <p className="text-xs text-slate-500">颜色方案与使用技巧</p>
              </div>
            </div>
            <div className="space-y-3">
              {resourceCategories[3].items.map((item) => (
                <DownloadCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        </div>

        <section>
          <h2 className="mb-6 text-lg font-semibold text-white">外部参考站点</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {externalSites.map((site) => (
              <a
                key={site.name}
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4 transition-all hover:border-white/20"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent2)]/10">
                    <site.icon size={18} className="text-[var(--accent2)]" />
                  </div>
                  <ExternalLink size={14} className="text-slate-500 transition-colors group-hover:text-[var(--accent2)]" />
                </div>
                <div className="text-sm font-semibold text-white">{site.name}</div>
                <div className="mt-1 text-xs text-slate-500">{site.desc}</div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
