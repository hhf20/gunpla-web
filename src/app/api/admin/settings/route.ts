import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'

const SETTINGS_ID = 'default'

export async function GET() {
  try {
    const settings = await prisma.siteSettings.upsert({
      where: { id: SETTINGS_ID },
      update: {},
      create: { id: SETTINGS_ID },
    })

    return NextResponse.json({
      settings: {
        siteName: '金屋藏胶',
        siteDescription: '社区共建的模型资料库',
        enableRegistration: true,
        enableComments: true,
        enableUploads: true,
        maintenanceMode: false,
        kitCount: settings.kitCount,
        manufacturerCount: settings.manufacturerCount,
        imageCount: settings.imageCount,
        contributorCount: settings.contributorCount,
      },
    })
  } catch (error) {
    console.error('Failed to fetch settings:', error)
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()

    const settings = await prisma.siteSettings.upsert({
      where: { id: SETTINGS_ID },
      update: {
        kitCount: Number(body.kitCount || 0),
        manufacturerCount: Number(body.manufacturerCount || 0),
        imageCount: Number(body.imageCount || 0),
        contributorCount: Number(body.contributorCount || 0),
      },
      create: {
        id: SETTINGS_ID,
        kitCount: Number(body.kitCount || 0),
        manufacturerCount: Number(body.manufacturerCount || 0),
        imageCount: Number(body.imageCount || 0),
        contributorCount: Number(body.contributorCount || 0),
      },
    })

    return NextResponse.json({
      settings: {
        siteName: body.siteName || '金屋藏胶',
        siteDescription: body.siteDescription || '社区共建的模型资料库',
        enableRegistration: Boolean(body.enableRegistration),
        enableComments: Boolean(body.enableComments),
        enableUploads: Boolean(body.enableUploads),
        maintenanceMode: Boolean(body.maintenanceMode),
        kitCount: settings.kitCount,
        manufacturerCount: settings.manufacturerCount,
        imageCount: settings.imageCount,
        contributorCount: settings.contributorCount,
      },
    })
  } catch (error) {
    console.error('Failed to save settings:', error)
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 })
  }
}
