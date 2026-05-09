import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'

import { prisma } from '@/lib/prisma'
import { modelUpdateSchema } from '@/lib/validators/model'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const model = await prisma.model.findUnique({
      where: { id },
      include: {
        manufacturer: {
          select: { id: true, name: true },
        },
        armaments: true,
        relatedVariants: true,
      },
    })

    if (!model) {
      return NextResponse.json({ error: 'Model not found' }, { status: 404 })
    }

    return NextResponse.json({ model })
  } catch (error) {
    console.error('Failed to fetch model:', error)
    return NextResponse.json({ error: 'Failed to fetch model' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const result = modelUpdateSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: result.error.flatten() },
        { status: 400 }
      )
    }

    const existing = await prisma.model.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Model not found' }, { status: 404 })
    }

    const {
      manufacturerId,
      reviewStatus,
      reviewNote,
      armaments,
      relatedVariants,
      ...rest
    } = result.data

    void armaments
    void relatedVariants

    const data: Prisma.ModelUpdateInput = {
      ...rest,
      ...(reviewStatus !== undefined
        ? {
            reviewStatus,
            reviewNote: reviewNote ?? null,
            reviewedAt: new Date(),
            reviewedBy: request.headers.get('x-admin-username') || 'admin',
          }
        : {}),
      ...(manufacturerId !== undefined
        ? {
            manufacturer: manufacturerId
              ? { connect: { id: manufacturerId } }
              : { disconnect: true },
          }
        : {}),
    }

    const model = await prisma.model.update({
      where: { id },
      data,
      include: {
        manufacturer: {
          select: { id: true, name: true },
        },
        armaments: true,
        relatedVariants: true,
      },
    })

    return NextResponse.json({ model })
  } catch (error) {
    console.error('Failed to update model:', error)
    return NextResponse.json({ error: 'Failed to update model' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await prisma.model.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Model not found' }, { status: 404 })
    }

    await prisma.model.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete model:', error)
    return NextResponse.json({ error: 'Failed to delete model' }, { status: 500 })
  }
}
