import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { getCurrentUser } from '@/lib/current-user'
import { normalizeSubmissionPayload } from '@/lib/model-submission'
import { prisma } from '@/lib/prisma'
import { modelCreateSchema } from '@/lib/validators/model'

const modelSubmissionSchema = modelCreateSchema
  .omit({
    reviewStatus: true,
    reviewNote: true,
    rating: true,
    ratingCount: true,
    inCollection: true,
    isLegendary: true,
    isFeatured: true,
    editorPick: true,
    armaments: true,
    relatedVariants: true,
  })
  .extend({
    type: z.enum(['create', 'update']).default('create'),
    targetModelId: z.string().min(1).optional(),
    changeReason: z.string().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'update' && !data.targetModelId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['targetModelId'],
        message: 'Target model is required for update submissions.',
      })
    }
  })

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

export async function GET() {
  try {
    const currentUser = await getCurrentUser()
    if (!currentUser) {
      return NextResponse.json({ error: 'Please login first' }, { status: 401 })
    }

    const submissions = await prisma.modelSubmission.findMany({
      where: { submitterId: currentUser.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: {
        targetModel: {
          select: {
            id: true,
            name: true,
            archiveNumber: true,
          },
        },
      },
    })

    return NextResponse.json({
      submissions: submissions.map((submission) => ({
        ...submission,
        tags: parseTags(submission.tags),
      })),
    })
  } catch (error) {
    console.error('List model submissions error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser()
    if (!currentUser) {
      return NextResponse.json({ error: 'Please login first' }, { status: 401 })
    }

    const body = await request.json()
    const result = modelSubmissionSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: result.error.flatten() },
        { status: 400 }
      )
    }

    const { type, targetModelId, changeReason, ...payload } = result.data

    if (type === 'update') {
      const existingModel = await prisma.model.findUnique({
        where: { id: targetModelId },
        select: { id: true },
      })

      if (!existingModel) {
        return NextResponse.json({ error: 'Target model not found' }, { status: 404 })
      }
    }

    const normalizedPayload = normalizeSubmissionPayload({
      ...payload,
      changeReason,
    })

    const submission = await prisma.modelSubmission.create({
      data: {
        ...normalizedPayload,
        type,
        targetModelId: type === 'update' ? targetModelId : null,
        submitterId: currentUser.id,
      },
    })

    await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        contributions: { increment: 1 },
      },
    })

    return NextResponse.json({ success: true, submission }, { status: 201 })
  } catch (error) {
    console.error('Create model submission error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
