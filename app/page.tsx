'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import ModelViewer from '@/components/ModelViewer'
import { toast } from 'react-toastify'

export default function Home() {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState<{
    filePath: string
    shareUrl: string
    qrCode: string
    name: string
  } | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [error, setError] = useState<string>('')

  // Default model URL (example model)
  const defaultModelUrl = 'https://modelviewer.dev/shared-assets/models/Astronaut.glb'

  // Cleanup preview URL to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Revoke previous preview URL before creating a new one
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl)
      }
      
      setFile(selectedFile)
      setError('')
      // Create preview URL
      const url = URL.createObjectURL(selectedFile)
      setPreviewUrl(url)
      setUploadResult(null)
    }
  }

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file')
      return
    }

    setUploading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Upload failed')
      }

      setUploadResult(result.data)
      // Revoke the blob URL after successful upload
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl)
      }
      setPreviewUrl(result.data.filePath)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleReset = () => {
    // Revoke blob URL when resetting
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl)
    }
    setFile(null)
    setUploadResult(null)
    setPreviewUrl('')
    setError('')
  }

  const copyToClipboard = async (text: string) => {
    try {
      // Try using modern Clipboard API
      await navigator.clipboard.writeText(text)
      toast.success('Link copied to clipboard!', {
        autoClose: 2000,
      })
      
    } catch (err) {
      // Fallback: use traditional method
      try {
        const textArea = document.createElement('textarea')
        textArea.value = text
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <div className="flex justify-center items-center gap-4 mb-4">
            <Image
              src="/ArealEnginelogo.png"
              alt="ArealEngine Logo"
              width={300}
              height={100}
              className="object-contain"
            />
          </div>
          <p className="text-gray-700 text-lg mb-4">
            Upload your 3D model, generate share links and QR codes
          </p>
          {/* <div className="flex justify-center gap-3">
            <a
              href="/studio"
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-all transform hover:scale-105 inline-flex items-center gap-2"
            >
              <span>🎨</span>
              <span>AI 生成模型</span>
            </a>
          </div> */}
        </header>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - 3D Viewer */}
          <div className="bg-white/90 rounded-2xl shadow-xl border border-gray-200/60 p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              {uploadResult ? 'Your Model' : previewUrl ? 'Preview' : 'Default Model'}
            </h2>
            <div className="aspect-square rounded-xl overflow-hidden bg-gray-100/50">
              <ModelViewer
                src={previewUrl || defaultModelUrl}
                alt="3D Model"
                autoRotate={true}
                cameraControls={true}
              />
            </div>
            {uploadResult && (
              <div className="mt-6 space-y-4">
                <div className="bg-gray-100/40 rounded-lg p-4 border border-gray-200/50">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Model Information
                  </h3>
                  <p className="text-gray-700">
                    <span className="font-medium">File Name:</span> {uploadResult.name}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Upload & Share */}
          <div className="space-y-6">
            {/* Upload Section */}
            {!uploadResult && (
              <div className="bg-white/90 rounded-2xl shadow-xl border border-gray-200/60 p-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Upload Model
                </h2>
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300/60 rounded-xl p-8 text-center hover:border-gray-400 transition-colors bg-gray-100/30">
                    <input
                      type="file"
                      accept=".glb,.gltf,.obj,.fbx,.usdz"
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="cursor-pointer block"
                    >
                      <div className="text-6xl mb-4">📦</div>
                      <p className="text-gray-700 mb-2">
                        Click or drag files here
                      </p>
                      <p className="text-gray-600 text-sm">
                        Supported formats: GLB, GLTF, OBJ, FBX, USDZ
                      </p>
                    </label>
                  </div>

                  {file && (
                    <div className="bg-gray-100/40 rounded-lg p-4 border border-gray-200/50">
                      <p className="text-gray-700">
                        <span className="font-medium">Selected:</span> {file.name}
                      </p>
                      <p className="text-gray-600 text-sm">
                        Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  )}

                  {error && (
                    <div className="bg-red-50 border border-red-300 rounded-lg p-4">
                      <p className="text-red-700">{error}</p>
                    </div>
                  )}

                  <button
                    onClick={handleUpload}
                    disabled={!file || uploading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                  >
                    {uploading ? 'Uploading...' : 'Upload Model'}
                  </button>
                </div>
              </div>
            )}

            {/* Share Section */}
            {uploadResult && (
              <div className="bg-white/90 rounded-2xl shadow-xl border border-gray-200/60 p-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Share Link
                </h2>
                <div className="space-y-4">
                  <div className="bg-gray-100/40 rounded-lg p-4 border border-gray-200/50">
                    <p className="text-gray-600 text-sm mb-2">Share Link</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={uploadResult.shareUrl}
                        readOnly
                        className="flex-1 bg-gray-50 border border-gray-300/60 text-gray-900 px-4 py-2 rounded-lg"
                      />
                      <button
                        onClick={() => copyToClipboard(uploadResult.shareUrl)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  <div className="bg-gray-100/40 rounded-lg p-6 border border-gray-200/50">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">
                      Scan QR Code to View
                    </h3>
                    <div className="flex justify-center">
                      <div className="bg-white p-4 rounded-lg border border-gray-300/40">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={uploadResult.qrCode}
                          alt="QR Code"
                          width={250}
                          height={250}
                          className="max-w-full h-auto"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleReset}
                    className="w-full bg-gray-200/60 hover:bg-gray-300/70 text-gray-900 font-semibold py-3 px-6 rounded-lg transition-colors"
                  >
                    Upload New Model
                  </button>
                </div>
              </div>
            )}

            {/* Instructions */}
            {!uploadResult && (
              <div className="bg-white/90 rounded-2xl shadow-xl border border-gray-200/60 p-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Instructions
                </h2>
                <ol className="space-y-3 text-gray-700">
                  <li className="flex items-start">
                    <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                      1
                    </span>
                    <span>Select or drag your 3D model file</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                      2
                    </span>
                    <span>Click the upload button to upload the model</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                      3
                    </span>
                    <span>Get the share link and QR code</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                      4
                    </span>
                    <span>Share with others via link or QR code</span>
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
