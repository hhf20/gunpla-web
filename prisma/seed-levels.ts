import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const levels = [
  { order: 1, name: '胶小白', title: '初入胶界', description: '刚接触模型制作的新手。', badge: '🥚', color: '#9CA3AF', effect: null, minScore: 0, maxScore: 99 },
  { order: 2, name: '胶粒', title: '入门胶佬', description: '已经完成基础素组。', badge: '🔧', color: '#6B7280', effect: null, minScore: 100, maxScore: 299 },
  { order: 3, name: '胶友', title: '素组熟手', description: '对模型制作流程更熟悉。', badge: '🛠️', color: '#3B82F6', effect: 'glow', minScore: 300, maxScore: 699 },
  { order: 4, name: '胶师', title: '涂装学徒', description: '开始尝试补色与基础涂装。', badge: '🎨', color: '#10B981', effect: 'glow', minScore: 700, maxScore: 1499 },
  { order: 5, name: '胶匠', title: '高阶涂装师', description: '作品具备更完整的完成度。', badge: '⚔️', color: '#14B8A6', effect: 'glow', minScore: 1500, maxScore: 2999 },
  { order: 6, name: '胶宗', title: '改造大师', description: '开始追求更强的结构与细节升级。', badge: '🧰', color: '#8B5CF6', effect: 'flame', minScore: 3000, maxScore: 4999 },
  { order: 7, name: '胶帝', title: '旧化宗师', description: '旧化风格趋于成熟。', badge: '💀', color: '#EC4899', effect: 'flame', minScore: 5000, maxScore: 7999 },
  { order: 8, name: '胶尊', title: '旧化魔王', description: '能稳定塑造完整氛围。', badge: '🔥', color: '#F97316', effect: 'flame', minScore: 8000, maxScore: 11999 },
  { order: 9, name: '胶王', title: '场景帝王', description: '开始构建更完整的故事场景。', badge: '👑', color: '#EAB308', effect: 'rainbow', minScore: 12000, maxScore: 17999 },
  { order: 10, name: '胶皇', title: '艺术大师', description: '形成鲜明的个人创作风格。', badge: '💎', color: '#A855F7', effect: 'rainbow', minScore: 18000, maxScore: 24999 },
  { order: 11, name: '胶神', title: '传奇胶佬', description: '在社区中具备较强影响力。', badge: '⭐', color: '#F43F5E', effect: 'legendary', minScore: 25000, maxScore: 34999 },
  { order: 12, name: '胶仙', title: '胶道飞升', description: '系统中的最高等级荣誉。', badge: '☁️', color: '#FFFFFF', effect: 'legendary', minScore: 35000, maxScore: null },
]

const titles = [
  { name: '素组新手', description: '完成第一件素组作品', badge: '🪛', color: '#9CA3AF', rarity: 'common', autoUnlock: true, unlockScore: 100 },
  { name: '入坑纪念', description: '收进第一盒模型', badge: '📦', color: '#9CA3AF', rarity: 'common', autoUnlock: true, unlockScore: 50 },
  { name: '工具控', description: '拥有一套趁手工具', badge: '🔧', color: '#9CA3AF', rarity: 'common', autoUnlock: true, unlockScore: 300 },
  { name: '分享者', description: '发布第一篇社区内容', badge: '✍️', color: '#9CA3AF', rarity: 'common', autoUnlock: true, unlockScore: 10 },
  { name: '评论家', description: '累计发表超过 20 条评论', badge: '💬', color: '#9CA3AF', rarity: 'common', autoUnlock: true, unlockScore: 100 },
  { name: '喷涂学徒', description: '首次尝试喷涂', badge: '🎨', color: '#3B82F6', rarity: 'rare', autoUnlock: true, unlockScore: 500 },
  { name: '水贴达人', description: '完成一次完整水贴作业', badge: '🧷', color: '#3B82F6', rarity: 'rare', autoUnlock: true, unlockScore: 400 },
  { name: '细节控', description: '累计完成多个细节改造', badge: '🧩', color: '#3B82F6', rarity: 'rare', autoUnlock: true, unlockScore: 1000 },
  { name: '旧化新手', description: '完成第一件旧化作品', badge: '🪖', color: '#3B82F6', rarity: 'rare', autoUnlock: true, unlockScore: 2000 },
  { name: '涂装新星', description: '作品获得较高点赞反馈', badge: '🌟', color: '#3B82F6', rarity: 'rare', autoUnlock: false, unlockScore: null },
  { name: '旧化大师', description: '旧化作品进入高质量专题', badge: '🪄', color: '#8B5CF6', rarity: 'epic', autoUnlock: true, unlockScore: 5000 },
  { name: '场景建筑师', description: '完成第一件完整场景作品', badge: '🏗️', color: '#8B5CF6', rarity: 'epic', autoUnlock: true, unlockScore: 8000 },
  { name: '旧化魔法师', description: '掌握多种旧化处理方式', badge: '✨', color: '#8B5CF6', rarity: 'epic', autoUnlock: true, unlockScore: 10000 },
  { name: '涂装宗师', description: '作品获得专题推荐', badge: '🏅', color: '#8B5CF6', rarity: 'epic', autoUnlock: false, unlockScore: null },
  { name: '社区领航员', description: '持续输出高质量社区内容', badge: '📣', color: '#8B5CF6', rarity: 'epic', autoUnlock: false, unlockScore: null },
  { name: '胶道先驱', description: '对平台模型内容建设有突出贡献', badge: '🚀', color: '#EAB308', rarity: 'legendary', autoUnlock: true, unlockScore: 20000 },
  { name: '模型艺术家', description: '作品具备鲜明个人风格', badge: '🖼️', color: '#EAB308', rarity: 'legendary', autoUnlock: false, unlockScore: null },
  { name: '胶道传奇', description: '累计贡献达到传奇级别', badge: '🏆', color: '#EAB308', rarity: 'legendary', autoUnlock: true, unlockScore: 30000 },
  { name: '神级改造师', description: '改造作品获得广泛传播', badge: '🛡️', color: '#EAB308', rarity: 'legendary', autoUnlock: false, unlockScore: null },
  { name: '胶道至尊', description: '系统最高荣誉称号', badge: '👑', color: '#EAB308', rarity: 'legendary', autoUnlock: true, unlockScore: 50000 },
]

async function main() {
  console.log('Starting level seed...')

  for (const title of titles) {
    await prisma.userTitle.upsert({
      where: { name: title.name },
      update: title,
      create: title,
    })
  }

  for (const level of levels) {
    await prisma.userLevel.upsert({
      where: { order: level.order },
      update: level,
      create: level,
    })
  }

  console.log('Level seed completed.')
}

main()
  .catch((error) => {
    console.error('Level seed failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
