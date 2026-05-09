/**
 * 胶之道 - 积分等级系统种子数据
 * 运行: npx tsx scripts/seed-levels.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const levels = [
  {
    order: 1,
    name: '胶小白',
    title: '初入胶界',
    description: '刚接触模型制作的新手，正在熟悉工具与流程。',
    badge: '🥚',
    color: '#9CA3AF',
    effect: null,
    minScore: 0,
    maxScore: 99,
  },
  {
    order: 2,
    name: '胶粒',
    title: '入门胶佬',
    description: '已经完成基础素组，开始建立自己的制作节奏。',
    badge: '🔧',
    color: '#6B7280',
    effect: null,
    minScore: 100,
    maxScore: 299,
  },
  {
    order: 3,
    name: '胶友',
    title: '素组熟手',
    description: '对零件处理、剪切和组合有了更稳定的判断。',
    badge: '🛠️',
    color: '#3B82F6',
    effect: 'glow',
    minScore: 300,
    maxScore: 699,
  },
  {
    order: 4,
    name: '胶师',
    title: '涂装学徒',
    description: '开始尝试渗线、补色和基础涂装。',
    badge: '🎨',
    color: '#10B981',
    effect: 'glow',
    minScore: 700,
    maxScore: 1499,
  },
  {
    order: 5,
    name: '胶匠',
    title: '高阶涂装师',
    description: '作品开始兼顾完成度、色彩和整体观感。',
    badge: '⚔️',
    color: '#14B8A6',
    effect: 'glow',
    minScore: 1500,
    maxScore: 2999,
  },
  {
    order: 6,
    name: '胶宗',
    title: '改造大师',
    description: '不再满足于原套件状态，开始追求结构和细节升级。',
    badge: '🧰',
    color: '#8B5CF6',
    effect: 'flame',
    minScore: 3000,
    maxScore: 4999,
  },
  {
    order: 7,
    name: '胶帝',
    title: '旧化宗师',
    description: '能稳定掌控旧化语言，让作品更具真实感。',
    badge: '💀',
    color: '#EC4899',
    effect: 'flame',
    minScore: 5000,
    maxScore: 7999,
  },
  {
    order: 8,
    name: '胶尊',
    title: '旧化魔王',
    description: '旧化表达成熟，能够塑造完整的战损氛围。',
    badge: '🔥',
    color: '#F97316',
    effect: 'flame',
    minScore: 8000,
    maxScore: 11999,
  },
  {
    order: 9,
    name: '胶王',
    title: '场景帝王',
    description: '开始构建更完整的叙事场景，而不只是单体作品。',
    badge: '👑',
    color: '#EAB308',
    effect: 'rainbow',
    minScore: 12000,
    maxScore: 17999,
  },
  {
    order: 10,
    name: '胶皇',
    title: '艺术大师',
    description: '作品完成度与辨识度兼具，具备鲜明个人风格。',
    badge: '💎',
    color: '#A855F7',
    effect: 'rainbow',
    minScore: 18000,
    maxScore: 24999,
  },
  {
    order: 11,
    name: '胶神',
    title: '传奇胶佬',
    description: '在社区中具备稳定口碑与影响力的高阶创作者。',
    badge: '⭐',
    color: '#F43F5E',
    effect: 'legendary',
    minScore: 25000,
    maxScore: 34999,
  },
  {
    order: 12,
    name: '胶仙',
    title: '胶道飞升',
    description: '达到了系统中的最高荣誉等级。',
    badge: '☁️',
    color: '#FFFFFF',
    effect: 'legendary',
    minScore: 35000,
    maxScore: null,
  },
]

const titles = [
  { name: '素组新手', description: '完成第一件素组作品', badge: '🪛', color: '#9CA3AF', rarity: 'common', autoUnlock: true, unlockScore: 100 },
  { name: '入坑纪念', description: '收进第一盒模型', badge: '📦', color: '#9CA3AF', rarity: 'common', autoUnlock: true, unlockScore: 50 },
  { name: '工具控', description: '积累了一套趁手的制作工具', badge: '🔧', color: '#9CA3AF', rarity: 'common', autoUnlock: true, unlockScore: 300 },
  { name: '分享者', description: '发布第一篇社区内容', badge: '✍️', color: '#9CA3AF', rarity: 'common', autoUnlock: true, unlockScore: 10 },
  { name: '评论家', description: '累计发表超过 20 条评论', badge: '💬', color: '#9CA3AF', rarity: 'common', autoUnlock: true, unlockScore: 100 },
  { name: '喷涂学徒', description: '首次尝试喷涂', badge: '🎨', color: '#3B82F6', rarity: 'rare', autoUnlock: true, unlockScore: 500 },
  { name: '水贴达人', description: '完成一次完整水贴作业', badge: '🧷', color: '#3B82F6', rarity: 'rare', autoUnlock: true, unlockScore: 400 },
  { name: '细节控', description: '累计完成多个细节改造', badge: '🧩', color: '#3B82F6', rarity: 'rare', autoUnlock: true, unlockScore: 1000 },
  { name: '旧化新手', description: '完成第一件旧化作品', badge: '🪖', color: '#3B82F6', rarity: 'rare', autoUnlock: true, unlockScore: 2000 },
  { name: '涂装新星', description: '作品获得较高点赞反馈', badge: '🌟', color: '#3B82F6', rarity: 'rare', autoUnlock: false, unlockScore: null },
  { name: '旧化大师', description: '旧化作品进入高质量档案或专题', badge: '🪄', color: '#8B5CF6', rarity: 'epic', autoUnlock: true, unlockScore: 5000 },
  { name: '场景建筑师', description: '完成第一件完整场景作品', badge: '🏗️', color: '#8B5CF6', rarity: 'epic', autoUnlock: true, unlockScore: 8000 },
  { name: '旧化魔法师', description: '熟练掌握多种旧化语言', badge: '✨', color: '#8B5CF6', rarity: 'epic', autoUnlock: true, unlockScore: 10000 },
  { name: '涂装宗师', description: '作品获得官方或专题推荐', badge: '🏅', color: '#8B5CF6', rarity: 'epic', autoUnlock: false, unlockScore: null },
  { name: '社区领航员', description: '在社区内持续输出高质量内容', badge: '📣', color: '#8B5CF6', rarity: 'epic', autoUnlock: false, unlockScore: null },
  { name: '胶道先驱', description: '对平台模型内容建设有突出贡献', badge: '🚀', color: '#EAB308', rarity: 'legendary', autoUnlock: true, unlockScore: 20000 },
  { name: '模型艺术家', description: '作品具备鲜明个人风格和较高辨识度', badge: '🖼️', color: '#EAB308', rarity: 'legendary', autoUnlock: false, unlockScore: null },
  { name: '胶道传奇', description: '累计贡献与口碑达到传奇级别', badge: '🏆', color: '#EAB308', rarity: 'legendary', autoUnlock: true, unlockScore: 30000 },
  { name: '神级改造师', description: '改造作品获得广泛传播', badge: '🛡️', color: '#EAB308', rarity: 'legendary', autoUnlock: false, unlockScore: null },
  { name: '胶道至尊', description: '系统中的最高荣誉称号', badge: '👑', color: '#EAB308', rarity: 'legendary', autoUnlock: true, unlockScore: 50000 },
]

async function main() {
  console.log('Starting level system seed...')

  console.log('\nCreating titles...')
  for (const title of titles) {
    const existing = await prisma.userTitle.findUnique({
      where: { name: title.name },
    })

    if (existing) {
      console.log(`  Skip title: ${title.name}`)
    } else {
      await prisma.userTitle.create({ data: title })
      console.log(`  Created title: ${title.name}`)
    }
  }

  console.log('\nCreating levels...')
  for (const level of levels) {
    const existing = await prisma.userLevel.findUnique({
      where: { order: level.order },
    })

    if (existing) {
      console.log(`  Skip level: Lv.${level.order} ${level.name}`)
    } else {
      await prisma.userLevel.create({ data: level })
      console.log(`  Created level: Lv.${level.order} ${level.name}`)
    }
  }

  console.log('\nCreating demo users...')
  const demoUsers = [
    { username: 'builder_demo_1', email: 'builder-demo-1@example.com', score: 2500, totalScore: 2500 },
    { username: 'builder_demo_2', email: 'builder-demo-2@example.com', score: 8500, totalScore: 8500 },
    { username: 'builder_demo_3', email: 'builder-demo-3@example.com', score: 15000, totalScore: 15000 },
  ]

  for (const userData of demoUsers) {
    const existing = await prisma.user.findUnique({
      where: { email: userData.email },
    })

    if (existing) {
      console.log(`  Skip user: ${userData.username}`)
      continue
    }

    const user = await prisma.user.create({
      data: userData,
    })

    const level = await prisma.userLevel.findFirst({
      where: {
        minScore: { lte: userData.totalScore },
        OR: [{ maxScore: { gte: userData.totalScore } }, { maxScore: null }],
      },
      orderBy: { order: 'desc' },
    })

    if (level) {
      await prisma.user.update({
        where: { id: user.id },
        data: { levelId: level.id },
      })
      console.log(`  Created user: ${userData.username} -> Lv.${level.order} ${level.name}`)
    }
  }

  console.log('\nLevel system seed completed.')
}

main()
  .catch((error) => {
    console.error('Level system seed failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
