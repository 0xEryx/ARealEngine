'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import ModelViewer from '@/components/ModelViewer'
import { toast } from 'react-toastify'

interface ModelData {
  id: string
  name: string
  fileName: string
  filePath: string
  fileSize: number
  mimeType: string
  uploadedAt: string
  shareUrl: string
  qrCode: string | null
  views: number
}

export default function ViewPage() {
  const params = useParams()
  const id = params?.id as string
  const [model, setModel] = useState<ModelData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showQR, setShowQR] = useState(false)

  useEffect(() => {
    if (id) {
      fetchModel()
    }
  }, [id])

  const fetchModel = async () => {
    try {
      const response = await fetch(`/api/model/${id}`)
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to load model')
      }

      setModel(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async () => {
    const url = window.location.href
    try {
      // Try using modern Clipboard API
      await navigator.clipboard.writeText(url)
      toast.success('Link copied to clipboard!', {
        autoClose: 2000,
      })
    } catch (err) {
      // Fallback: use traditional method
      try {
        const textArea = document.createElement('textarea')
        textArea.value = url
        textArea.style.position = 'fixed'
        textArea.style.left = '-999999px'
        textArea.style.top = '-999999px'
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()
        const successful = document.execCommand('copy')
        document.body.removeChild(textArea)
        
        if (successful) {
          toast.success('Link copied to clipboard!', {
            autoClose: 2000,
          })
        } else {
          throw new Error('Copy failed')
        }
      } catch (fallbackErr) {
        console.error('Copy failed:', fallbackErr)
        toast.error('Copy failed, please copy the link manually', {
          autoClose: 4000,
        })
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-700 text-lg">Loading...</p>
        </div>
      </div>
    )
  }

  if (error || !model) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Model Not Found</h1>
          <p className="text-gray-600 mb-6">{error || 'The model may have been deleted or the link is invalid'}</p>
          <a
            href="/"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors inline-block"
          >
            Back to Home
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-4 md:py-8">
        {/* Header */}
        <header className="mb-4 md:mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4">
            <div className="flex-1">
              <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 md:mb-2 break-words">{model.name}</h1>
              <p className="text-gray-600 text-xs md:text-sm">
                {model.views} views | {new Date(model.uploadedAt).toLocaleDateString('en-US')}
              </p>
            </div>
            <a
              href="/"
              className="bg-gray-200/60 hover:bg-gray-300/70 text-gray-900 font-semibold py-2 px-4 md:px-6 rounded-lg transition-colors text-sm md:text-base whitespace-nowrap self-end sm:self-auto"
            >
              Back to Home
            </a>
          </div>
        </header>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Viewer - 手机端纵向，桌面端方形 */}
          <div className="lg:col-span-2 flex">
            <div className="bg-gray-50/90 rounded-2xl shadow-xl border border-gray-200/60 p-4 md:p-6 flex-1 flex flex-col">
              {/* 手机端3:4纵向，桌面端16:10横向 */}
              <div className="w-full rounded-xl overflow-hidden bg-gray-100/50 aspect-[3/4] lg:aspect-[16/14] lg:mt-auto">
                <ModelViewer
                  src={model.filePath}
                  alt={model.name}
                  autoRotate={true}
                  cameraControls={true}
                />
              </div>
            </div>
          </div>

          {/* Sidebar - 包含所有信息，桌面端紧凑布局，底部对齐 */}
          <div className="flex flex-col space-y-4 lg:space-y-3">
            {/* 模型信息和AR提示合并卡片 */}
            <div className="bg-gray-50/90 rounded-2xl shadow-xl border border-gray-200/60 p-4 lg:p-5">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Model Information</h2>
              <div className="space-y-2">
                <div className="bg-gray-100/40 rounded-lg p-3 border border-gray-200/50">
                  <p className="text-gray-600 text-xs mb-1">File Size</p>
                  <p className="text-gray-900 font-semibold text-sm">
                    {(model.fileSize / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <div className="bg-gray-100/40 rounded-lg p-3 border border-gray-200/50">
                  <p className="text-gray-600 text-xs mb-1">File Format</p>
                  <p className="text-gray-900 font-semibold text-sm">
                    {model.fileName.split('.').pop()?.toUpperCase()}
                  </p>
                </div>
              </div>
              
              {/* AR hint integrated in model info card */}
              <div className="mt-3 bg-gray-100/50 border border-gray-300/50 rounded-lg p-3">
                <p className="text-gray-900 text-xs">
                  💡 AR viewing supported
                </p>
              </div>
            </div>

            {/* Share Card */}
            <div className="bg-gray-50/90 rounded-2xl shadow-xl border border-gray-200/60 p-4 lg:p-5">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Share</h2>
              <div className="space-y-2 lg:space-y-2.5">
                <button
                  onClick={copyToClipboard}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  <span>📋</span>
                  <span>Copy Link</span>
                </button>

                <button
                  onClick={() => setShowQR(!showQR)}
                  className="w-full bg-gray-200/60 hover:bg-gray-300/70 text-gray-900 font-semibold py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  <span>📱</span>
                  <span>{showQR ? 'Hide' : 'Show'} QR Code</span>
                </button>

                {showQR && model.qrCode && (
                  <div className="bg-gray-100/40 rounded-lg p-3 lg:p-4 flex justify-center border border-gray-200/50">
                    <div className="bg-white p-2 lg:p-3 rounded-lg border border-gray-300/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={model.qrCode}
                        alt="QR Code"
                        width={160}
                        height={160}
                        className="max-w-full h-auto"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Instructions - 桌面端更紧凑 */}
            <div className="bg-gray-50/90 rounded-2xl shadow-xl border border-gray-200/60 p-4 lg:p-5">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Controls</h2>
              <ul className="space-y-1.5 lg:space-y-2 text-gray-700 text-xs">
                <li className="flex items-start">
                  <span className="mr-2">🖱️</span>
                  <span>Left drag to rotate</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">🔍</span>
                  <span>Scroll to zoom</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">🤚</span>
                  <span>Right drag to pan</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">📱</span>
                  <span>Touch gestures supported</span>
                </li>
              </ul>
            </div>

            {/* Upload Your Own - 桌面端更紧凑，底部对齐 */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl shadow-2xl p-4 lg:p-5 text-center mt-auto">
              <h3 className="text-base lg:text-lg font-semibold text-white mb-1.5">
                Upload Your Model
              </h3>
              <p className="text-blue-100 text-xs mb-3">
                Create 3D showcase page
              </p>
              <a
                href="/"
                className="bg-white hover:bg-gray-100 text-blue-600 font-semibold py-2 px-4 rounded-lg transition-colors inline-block text-sm"
              >
                Upload Now
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

