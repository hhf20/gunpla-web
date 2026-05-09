import { Search, BookOpen, MessageCircle, FileQuestion } from 'lucide-react'
import { Card, CardBody } from '@/components/ui/Card'

const faqs = [
  {
    q: '如何把模型加入我的收藏或关注列表？',
    a: '当前阶段建议先通过档案详情页、搜索和作品关联来管理关注内容，后续会补完整的个人中心能力。',
  },
  {
    q: '提交资料后会发生什么？',
    a: '资料、作品和投稿都会先进入审核流程。审核通过后，内容会进入对应的前台展示模块。',
  },
  {
    q: '如何修正已有模型信息？',
    a: '可以通过资料贡献或后台维护流程补充更正字段，后续会继续补齐前台发起修订的体验。',
  },
  {
    q: '目前支持哪些内容类型？',
    a: '当前主要支持模型档案、作品展示、投稿文章和社区讨论，后续会继续扩展帮助与资源内容。',
  },
]

const guides = [
  { icon: BookOpen, title: '新手指南', desc: '快速了解 PMA 的核心功能和页面入口' },
  { icon: Search, title: '搜索技巧', desc: '更高效地查找模型、厂商和内容' },
  { icon: MessageCircle, title: '社区规则', desc: '参与讨论前建议先阅读基础准则' },
]

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="mb-12 text-center">
          <h1 className="mb-2 text-2xl font-bold text-white">帮助中心</h1>
          <p className="text-sm text-slate-400">常见问题、使用说明与项目当前阶段的功能指引。</p>
        </div>

        <div className="mb-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {guides.map((guide) => (
            <Card key={guide.title} className="cursor-default">
              <CardBody className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent2)]/10">
                  <guide.icon size={18} className="text-[var(--accent2)]" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{guide.title}</div>
                  <div className="text-[10px] text-slate-500">{guide.desc}</div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>

        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
          <FileQuestion size={16} className="text-[var(--accent2)]" />
          常见问题
        </h2>

        <div className="space-y-3">
          {faqs.map((faq) => (
            <Card key={faq.q}>
              <CardBody className="py-4">
                <h3 className="mb-1 text-sm font-medium text-white">{faq.q}</h3>
                <p className="text-xs text-slate-400">{faq.a}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
