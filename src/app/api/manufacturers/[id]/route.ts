import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const manufacturer = await prisma.manufacturer.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        nameEn: true,
        country: true,
        foundedYear: true,
        website: true,
        description: true,
        kitCount: true,
        models: {
          where: { reviewStatus: 'approved' },
          orderBy: { releaseYear: 'desc' },
          select: {
            id: true,
            name: true,
            grade: true,
            scale: true,
            releaseYear: true,
            rating: true,
          },
        },
      },
    })

    if (!manufacturer) {
      return NextResponse.json({ error: 'Manufacturer not found' }, { status: 404 })
    }

    return NextResponse.json({ manufacturer })
  } catch (error) {
    console.error('Failed to fetch manufacturer:', error)
    return NextResponse.json({ error: 'Failed to fetch manufacturer' }, { status: 500 })
  }
}
