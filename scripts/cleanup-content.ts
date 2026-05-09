import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function parseJsonArray(value: string | null | undefined) {
  if (!value) return [] as string[]

  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

async function cleanupCommunityPosts() {
  const posts = await prisma.communityPost.findMany({
    where: { reviewStatus: 'approved' },
    select: {
      id: true,
      images: true,
    },
  })

  const stalePosts = posts.filter((post) =>
    parseJsonArray(post.images).some((item) => item.startsWith('/images/post'))
  )

  for (const post of stalePosts) {
    await prisma.communityPost.update({
      where: { id: post.id },
      data: {
        images: JSON.stringify([]),
      },
    })
  }

  return stalePosts.length
}

async function cleanupBrokenWorks() {
  const works = await prisma.work.findMany({
    select: {
      id: true,
      imageUrls: true,
      coverImageUrl: true,
      reviewStatus: true,
    },
  })

  const brokenWorks = works.filter((work) => {
    const images = parseJsonArray(work.imageUrls)
    return work.reviewStatus === 'approved' && (images.length === 0 || !work.coverImageUrl)
  })

  for (const work of brokenWorks) {
    await prisma.work.update({
      where: { id: work.id },
      data: {
        reviewStatus: 'pending',
        reviewNote: '系统已自动回收缺少作品图片的历史记录，请补充图片后重新提交审核。',
        reviewedAt: new Date(),
        reviewedBy: 'system-cleanup',
        coverImageUrl: null,
      },
    })
  }

  return brokenWorks.length
}

async function main() {
  const [communityCount, workCount] = await Promise.all([
    cleanupCommunityPosts(),
    cleanupBrokenWorks(),
  ])

  console.log(
    JSON.stringify(
      {
        cleanedCommunityPosts: communityCount,
        downgradedWorks: workCount,
      },
      null,
      2
    )
  )
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
