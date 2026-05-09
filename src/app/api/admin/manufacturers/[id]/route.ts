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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const manufacturer = await prisma.manufacturer.update({
      where: { id },
      data: {
        slug: body.slug,
        name: body.name,
        nameEn: body.nameEn || null,
        country: body.country,
        website: body.website || null,
        description: body.description || null,
      },
    })

    return NextResponse.json({ manufacturer })
  } catch (error) {
    console.error('Failed to update manufacturer:', error)
    return NextResponse.json({ error: 'Failed to update manufacturer' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    await prisma.manufacturer.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete manufacturer:', error)
    return NextResponse.json({ error: 'Failed to delete manufacturer' }, { status: 500 })
  }
}
