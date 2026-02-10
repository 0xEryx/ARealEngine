import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const model = await prisma.model3D.findUnique({
      where: {
        shareUrl: id,
      },
    })

    if (!model) {
      return NextResponse.json(
        { error: 'Model not found' },
        { status: 404 }
      )
    }

    // Increment view count
    await prisma.model3D.update({
      where: { id: model.id },
      data: { views: model.views + 1 },
    })

    return NextResponse.json({
      success: true,
      data: model,
    })
  } catch (error) {
    console.error('Error fetching model:', error)
    return NextResponse.json(
      { error: 'Failed to fetch model' },
      { status: 500 }
    )
  }
}

