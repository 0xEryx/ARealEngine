import { NextRequest, NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'
import { prisma } from '@/lib/db'
import QRCode from 'qrcode'

// Check if running in Vercel environment
const isVercel = process.env.VERCEL === '1'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      )
    }

    // Validate file type (supports common 3D model formats)
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()
    const allowedExtensions = ['.glb', '.gltf', '.obj', '.fbx', '.usdz']
    
    if (!allowedExtensions.includes(fileExtension)) {
      return NextResponse.json(
        { error: 'Invalid file type. Supported formats: GLB, GLTF, OBJ, FBX, USDZ' },
        { status: 400 }
      )
    }

    // Generate unique filename
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 15)
    const uniqueFileName = `${timestamp}-${randomString}${fileExtension}`
    
    let fileUrl: string

    if (isVercel) {
      // Production: use Vercel Blob Storage
      const blob = await put(uniqueFileName, file, {
        access: 'public',
        addRandomSuffix: false,
      })
      fileUrl = blob.url
    } else {
      // Local development: save to public/uploads directory
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
      if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true })
      }
      
      const filePath = path.join(uploadsDir, uniqueFileName)
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      await writeFile(filePath, buffer)
      
      fileUrl = `/uploads/${uniqueFileName}`
    }

    // Generate share URL
    const shareId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    
    // Dynamically get the current access URL
    const host = request.headers.get('host') || 'localhost:3000'
    const protocol = request.headers.get('x-forwarded-proto') || 
                     (host.includes('localhost') || host.includes('127.0.0.1') ? 'http' : 'https')
    const baseUrl = `${protocol}://${host}`
    const shareUrl = `${baseUrl}/view/${shareId}`

    // Generate QR Code
    const qrCodeDataUrl = await QRCode.toDataURL(shareUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    })

    // Save to database
    const model = await prisma.model3D.create({
      data: {
        name: file.name,
        fileName: uniqueFileName,
        filePath: fileUrl, // Use dynamic file URL (Vercel Blob or local path)
        fileSize: file.size,
        mimeType: file.type,
        shareUrl: shareId,
        qrCode: qrCodeDataUrl,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        id: model.id,
        name: model.name,
        filePath: fileUrl, // 返回动态文件 URL
        shareUrl: shareUrl,
        shareId: shareId,
        qrCode: qrCodeDataUrl,
      },
    })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    )
  }
}

