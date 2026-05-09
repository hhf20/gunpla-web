import { NextRequest, NextResponse } from 'next/server'

import { getCurrentUser } from '@/lib/current-user'
import { prisma } from '@/lib/prisma'
import { normalizeTags, parseJsonArray } from '@/lib/works'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const currentUser = await getCurrentUser()
    const isOwner = currentUser?.id === id

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        level: true,
        unlockedTitles: {
          include: {
            title: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const [works, posts, articles, modelSubmissions, workCounts, postCounts, articleCounts, modelSubmissionCounts] = await Promise.all([
      prisma.work.findMany({
        where: {
          authorId: id,
          ...(isOwner ? {} : { reviewStatus: 'approved' }),
        },
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          title: true,
          category: true,
          tags: true,
          coverImageUrl: true,
          reviewStatus: true,
          reviewNote: true,
          createdAt: true,
        },
      }),
      prisma.communityPost.findMany({
        where: {
          authorName: user.username,
          ...(isOwner ? {} : { reviewStatus: 'approved', isHidden: false }),
        },
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          content: true,
          images: true,
          modelName: true,
          reviewStatus: true,
          reviewNote: true,
          createdAt: true,
        },
      }),
      prisma.encyclopediaArticle.findMany({
        where: {
          authorId: id,
          ...(isOwner ? {} : { reviewStatus: 'approved' }),
        },
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          title: true,
          slug: true,
          type: true,
          coverImage: true,
          reviewStatus: true,
          reviewNote: true,
          createdAt: true,
        },
      }),
      prisma.modelSubmission.findMany({
        where: {
          submitterId: id,
          ...(isOwner ? {} : { reviewStatus: 'approved' }),
        },
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          type: true,
          name: true,
          brand: true,
          reviewStatus: true,
          reviewNote: true,
          createdAt: true,
          targetModel: {
            select: {
              id: true,
              name: true,
              archiveNumber: true,
            },
          },
        },
      }),
      prisma.work.groupBy({
        by: ['reviewStatus'],
        where: { authorId: id },
        _count: { reviewStatus: true },
      }),
      prisma.communityPost.groupBy({
        by: ['reviewStatus'],
        where: { authorName: user.username },
        _count: { reviewStatus: true },
      }),
      prisma.encyclopediaArticle.groupBy({
        by: ['reviewStatus'],
        where: { authorId: id },
        _count: { reviewStatus: true },
      }),
      prisma.modelSubmission.groupBy({
        by: ['reviewStatus'],
        where: { submitterId: id },
        _count: { reviewStatus: true },
      }),
    ])

    const toCountMap = (
      rows: Array<{ reviewStatus: string; _count: { reviewStatus: number } }>
    ) =>
      rows.reduce<Record<string, number>>((acc, row) => {
        acc[row.reviewStatus] = row._count.reviewStatus
        return acc
      }, {})

    const workStatusCounts = toCountMap(workCounts)
    const postStatusCounts = toCountMap(postCounts)
    const articleStatusCounts = toCountMap(articleCounts)
    const modelSubmissionStatusCounts = toCountMap(modelSubmissionCounts)

    return NextResponse.json({
      user: {
        ...user,
        email: isOwner ? user.email : null,
        viewerIsOwner: isOwner,
        titles: user.unlockedTitles.map((item) => item.title),
        contentSummary: {
          works: {
            total: isOwner ? works.length + Math.max((workStatusCounts.pending || 0) + (workStatusCounts.rejected || 0) + (workStatusCounts.approved || 0) - works.length, 0) : workStatusCounts.approved || 0,
            approved: workStatusCounts.approved || 0,
            pending: isOwner ? workStatusCounts.pending || 0 : 0,
            rejected: isOwner ? workStatusCounts.rejected || 0 : 0,
          },
          posts: {
            total: isOwner ? posts.length + Math.max((postStatusCounts.pending || 0) + (postStatusCounts.rejected || 0) + (postStatusCounts.approved || 0) - posts.length, 0) : postStatusCounts.approved || 0,
            approved: postStatusCounts.approved || 0,
            pending: isOwner ? postStatusCounts.pending || 0 : 0,
            rejected: isOwner ? postStatusCounts.rejected || 0 : 0,
          },
          articles: {
            total: isOwner ? articles.length + Math.max((articleStatusCounts.pending || 0) + (articleStatusCounts.rejected || 0) + (articleStatusCounts.approved || 0) - articles.length, 0) : articleStatusCounts.approved || 0,
            approved: articleStatusCounts.approved || 0,
            pending: isOwner ? articleStatusCounts.pending || 0 : 0,
            rejected: isOwner ? articleStatusCounts.rejected || 0 : 0,
          },
          modelSubmissions: {
            total: isOwner
              ? modelSubmissions.length +
                Math.max(
                  (modelSubmissionStatusCounts.pending || 0) +
                    (modelSubmissionStatusCounts.rejected || 0) +
                    (modelSubmissionStatusCounts.approved || 0) -
                    modelSubmissions.length,
                  0
                )
              : modelSubmissionStatusCounts.approved || 0,
            approved: modelSubmissionStatusCounts.approved || 0,
            pending: isOwner ? modelSubmissionStatusCounts.pending || 0 : 0,
            rejected: isOwner ? modelSubmissionStatusCounts.rejected || 0 : 0,
          },
        },
        recentWorks: works.map((work) => ({
          ...work,
          reviewNote: isOwner ? work.reviewNote : null,
          tags: normalizeTags(work.tags),
        })),
        recentPosts: posts.map((post) => ({
          ...post,
          reviewNote: isOwner ? post.reviewNote : null,
          images: parseJsonArray(post.images),
        })),
        recentArticles: articles.map((article) => ({
          ...article,
          reviewNote: isOwner ? article.reviewNote : null,
        })),
        recentModelSubmissions: modelSubmissions.map((submission) => ({
          ...submission,
          reviewNote: isOwner ? submission.reviewNote : null,
        })),
      },
    })
  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
  }
}
