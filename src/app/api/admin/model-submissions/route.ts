import { NextRequest, NextResponse } from 'next/server'

import { getCurrentAdmin } from '@/lib/current-admin'
import { prisma } from '@/lib/prisma'

function parseTags(rawTags: string | null | undefined) {
  if (!rawTags) {
    return []
  }

  try {
    const parsed = JSON.parse(rawTags)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return rawTags
      .split(/[,，\s]+/)
      .map((tag) => tag.trim())
      .filter(Boolean)
  }
}

function parseStringArray(rawValue: string | null | undefined) {
  if (!rawValue) {
    return []
  }

  try {
    const parsed = JSON.parse(rawValue)
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : []
  } catch {
    return rawValue
      .split(/[\n,，]/)
      .map((item) => item.trim())
      .filter(Boolean)
  }
}

export async function GET(request: NextRequest) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const reviewStatus = searchParams.get('reviewStatus') || ''
    const type = searchParams.get('type') || ''
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const skip = (page - 1) * limit

    const where: {
      reviewStatus?: string
      type?: string
    } = {}

    if (reviewStatus) {
      where.reviewStatus = reviewStatus
    }

    if (type) {
      where.type = type
    }

    const [submissions, total] = await Promise.all([
      prisma.modelSubmission.findMany({
        where,
        orderBy:
          reviewStatus === 'pending'
            ? { createdAt: 'desc' }
            : [{ reviewedAt: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
        include: {
          submitter: {
            select: {
              id: true,
              username: true,
            },
          },
          targetModel: {
            select: {
              id: true,
              archiveNumber: true,
              name: true,
              nameEn: true,
              brand: true,
              manufacturerId: true,
              scale: true,
              grade: true,
              series: true,
              releaseYear: true,
              releaseMonth: true,
              releasePrice: true,
              productCode: true,
              originalPriceJPY: true,
              originalPriceCNY: true,
              currentPriceMinCNY: true,
              currentPriceMaxCNY: true,
              reprintPlan: true,
              reprintDate: true,
              reprintPriceJPY: true,
              boxDimensions: true,
              ageRating: true,
              requiresBattery: true,
              piecesCount: true,
              runnerCount: true,
              height: true,
              weight: true,
              material: true,
              paintDifficulty: true,
              customizationLevel: true,
              assemblyDifficulty: true,
              distributionType: true,
              rarity: true,
              markingType: true,
              instructionManual: true,
              partsListUrl: true,
              boxArtUrl: true,
              description: true,
              specifications: true,
              status: true,
              tags: true,
              images: true,
              thumbnail: true,
            },
          },
        },
      }),
      prisma.modelSubmission.count({ where }),
    ])

    return NextResponse.json({
      submissions: submissions.map((submission) => ({
        ...submission,
        tags: parseTags(submission.tags),
        images: parseStringArray(submission.images),
        targetModel: submission.targetModel
          ? {
              ...submission.targetModel,
              tags: parseTags(submission.targetModel.tags),
              images: parseStringArray(submission.targetModel.images),
            }
          : null,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('List admin model submissions error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
