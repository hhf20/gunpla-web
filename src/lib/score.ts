import { prisma } from './prisma'

// ═══════════════════════════════════════════════════════════════
// 积分规则配置
// ═══════════════════════════════════════════════════════════════

export const ScoreRules = {
  // 贡献相关
  contribution: {
    addModel: 50,        // 添加新模型
    editModel: 20,       // 编辑模型信息
    addImage: 10,        // 上传图片
    addReview: 30,       // 撰写评测
  },
  
  // 社区互动
  community: {
    post: 10,            // 发布帖子
    comment: 5,          // 发表评论
    likeReceived: 2,     // 收到点赞
    share: 5,            // 分享
  },
  
  // 收藏相关
  collection: {
    add: 3,              // 添加收藏
    complete: 100,       // 完成制作
  },
  
  // 每日任务
  daily: {
    login: 5,            // 每日登录
    checkIn: 10,         // 签到
  },
  
  // 成就奖励
  achievement: {
    firstContribution: 100,  // 首次贡献
    levelUp: 50,             // 升级奖励
    rankUp: 200,             // 段位提升
  }
} as const

// ═══════════════════════════════════════════════════════════════
// 积分操作
// ═══════════════════════════════════════════════════════════════

interface AddScoreParams {
  userId: string
  score: number
  type: string
  description: string
  relatedId?: string
  relatedType?: string
}

/**
 * 添加积分
 */
export async function addScore({
  userId,
  score,
  type,
  description,
  relatedId,
  relatedType,
}: AddScoreParams) {
  return await prisma.$transaction(async (tx) => {
    // 获取用户当前积分
    const user = await tx.user.findUnique({
      where: { id: userId },
      include: { level: true }
    })
    
    if (!user) {
      throw new Error('User not found')
    }
    
    const newScore = user.score + score
    const newTotalScore = user.totalScore + score
    
    // 检查是否需要升级
    const nextLevel = await tx.userLevel.findFirst({
      where: {
        minScore: { lte: newTotalScore },
        OR: [
          { maxScore: { gte: newTotalScore } },
          { maxScore: null }
        ],
        isActive: true,
      },
      orderBy: { order: 'desc' },
    })
    
    // 更新用户积分和等级
    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: {
        score: newScore,
        totalScore: newTotalScore,
        levelId: nextLevel?.id || user.levelId,
      },
      include: {
        level: true,
      },
    })
    
    // 记录积分日志
    await tx.scoreLog.create({
      data: {
        userId,
        score,
        totalScore: newTotalScore,
        type,
        description,
        relatedId,
        relatedType,
      },
    })
    
    // 检查是否解锁新称号
    if (nextLevel?.unlockTitleId) {
      const existingTitle = await tx.userUnlockedTitle.findUnique({
        where: {
          userId_titleId: {
            userId,
            titleId: nextLevel.unlockTitleId,
          },
        },
      })
      
      if (!existingTitle) {
        await tx.userUnlockedTitle.create({
          data: {
            userId,
            titleId: nextLevel.unlockTitleId,
          },
        })
      }
    }
    
    // 检查自动解锁的称号
    const autoUnlockTitles = await tx.userTitle.findMany({
      where: {
        autoUnlock: true,
        unlockScore: { lte: newTotalScore },
      },
    })
    
    for (const title of autoUnlockTitles) {
      const existing = await tx.userUnlockedTitle.findUnique({
        where: {
          userId_titleId: {
            userId,
            titleId: title.id,
          },
        },
      })
      
      if (!existing) {
        await tx.userUnlockedTitle.create({
          data: {
            userId,
            titleId: title.id,
          },
        })
      }
    }
    
    return {
      user: updatedUser,
      levelUp: nextLevel?.id !== user.levelId ? nextLevel : null,
    }
  })
}

/**
 * 扣除积分
 */
export async function deductScore({
  userId,
  score,
  type,
  description,
  relatedId,
  relatedType,
}: AddScoreParams) {
  return await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
    })
    
    if (!user) {
      throw new Error('User not found')
    }
    
    if (user.score < score) {
      throw new Error('Insufficient score')
    }
    
    const newScore = user.score - score
    
    // 更新用户积分
    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: {
        score: newScore,
      },
    })
    
    // 记录积分日志（负值）
    await tx.scoreLog.create({
      data: {
        userId,
        score: -score,
        totalScore: user.totalScore,
        type,
        description,
        relatedId,
        relatedType,
      },
    })
    
    return { user: updatedUser }
  })
}

/**
 * 获取用户积分历史
 */
export async function getScoreHistory(userId: string, limit = 20) {
  return await prisma.scoreLog.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
}

/**
 * 获取用户当前等级进度
 */
export async function getLevelProgress(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { level: true },
  })
  
  if (!user || !user.level) {
    return null
  }
  
  const nextLevel = await prisma.userLevel.findFirst({
    where: {
      order: { gt: user.level.order },
      isActive: true,
    },
    orderBy: { order: 'asc' },
  })
  
  const currentMin = user.level.minScore
  const currentMax = user.level.maxScore || (nextLevel?.minScore || currentMin + 1000)
  const progress = Math.min(100, Math.max(0, 
    ((user.totalScore - currentMin) / (currentMax - currentMin)) * 100
  ))
  
  return {
    current: user.level,
    next: nextLevel,
    progress: Math.round(progress),
    currentScore: user.totalScore,
    needScore: nextLevel ? nextLevel.minScore - user.totalScore : 0,
  }
}
