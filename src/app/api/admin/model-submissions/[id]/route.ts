import { NextRequest, NextResponse } from 'next/server'

import {
  buildModelCreateDataFromSubmission,
  buildModelUpdateDataFromSubmission,
} from '@/lib/model-submission'
import { getCurrentAdmin } from '@/lib/current-admin'
import { prisma } from '@/lib/prisma'

function nextArchiveNumber(count: number) {
  return `PMA-${String(count + 1).padStart(6, '0')}`
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getCurrentAdmin()
    if (!admin) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const reviewStatus =
      body.reviewStatus === 'approved' || body.reviewStatus === 'rejected'
        ? body.reviewStatus
        : null
    const reviewNote =
      typeof body.reviewNote === 'string' ? body.reviewNote.trim() : null

    if (!reviewStatus) {
      return NextResponse.json({ error: 'Invalid review status' }, { status: 400 })
    }

    const existing = await prisma.modelSubmission.findUnique({
      where: { id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
    }

    const approvedModelId = await prisma.$transaction(async (tx) => {
      let createdOrUpdatedModelId: string | null = null

      if (reviewStatus === 'approved') {
        if (existing.type === 'create') {
          const modelCount = await tx.model.count()
          const archiveNumber = existing.archiveNumber || nextArchiveNumber(modelCount)
          const duplicate = await tx.model.findUnique({
            where: { archiveNumber },
            select: { id: true },
          })

          const created = await tx.model.create({
            data: buildModelCreateDataFromSubmission({
              ...existing,
              archiveNumber: duplicate
                ? `${archiveNumber}-${Date.now().toString().slice(-4)}`
                : archiveNumber,
              reviewedBy: admin.username,
              reviewedAt: new Date(),
            }),
          })

          createdOrUpdatedModelId = created.id
        } else {
          if (!existing.targetModelId) {
            throw new Error('Missing target model id for update submission')
          }

          const target = await tx.model.findUnique({
            where: { id: existing.targetModelId },
            select: { id: true },
          })

          if (!target) {
            throw new Error('Target model not found')
          }

          const updated = await tx.model.update({
            where: { id: existing.targetModelId },
            data: buildModelUpdateDataFromSubmission({
              ...existing,
              reviewedBy: admin.username,
              reviewedAt: new Date(),
            }),
          })

          createdOrUpdatedModelId = updated.id
        }
      }

      await tx.modelSubmission.update({
        where: { id: existing.id },
        data: {
          reviewStatus,
          reviewNote,
          reviewedAt: new Date(),
          reviewedBy: admin.username,
        },
      })

      return createdOrUpdatedModelId
    })

    return NextResponse.json({
      success: true,
      reviewStatus,
      approvedModelId,
    })
  } catch (error) {
    console.error('Review model submission error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
