import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'

function isDemoModel(model: { name: string; archiveNumber?: string | null }) {
  const name = model.name.toLowerCase()
  const archiveNumber = model.archiveNumber?.toLowerCase() || ''
  return name.includes('test') || archiveNumber.includes('test')
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const model = await prisma.model.findFirst({
      where: {
        id,
        reviewStatus: 'approved',
      },
      include: {
        manufacturer: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        armaments: true,
        relatedVariants: true,
      },
    })

    if (!model || isDemoModel(model)) {
      return NextResponse.json({ error: 'Model not found' }, { status: 404 })
    }

    return NextResponse.json({ model })
  } catch (error) {
    console.error('Get model detail error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
