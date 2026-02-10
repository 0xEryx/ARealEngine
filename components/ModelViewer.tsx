'use client'

import { useEffect, useRef, useState } from 'react'

interface ModelViewerProps {
  src: string
  alt?: string
  autoRotate?: boolean
  cameraControls?: boolean
  className?: string
}

export default function ModelViewer({
  src,
  alt = '3D Model',
  autoRotate = true,
  cameraControls = true,
  className = '',
}: ModelViewerProps) {
  const modelViewerRef = useRef<HTMLElement>(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    // Set client-side flag to prevent hydration mismatch
    setIsClient(true)

    // Dynamically load model-viewer script
    const existingScript = document.querySelector('script[src*="model-viewer"]')
    
    if (!existingScript) {
      const script = document.createElement('script')
      script.type = 'module'
      script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js'
      document.head.appendChild(script)

      return () => {
        // Cleanup
        if (document.head.contains(script)) {
          document.head.removeChild(script)
        }
      }
    }
  }, [])

  // Return placeholder during SSR to prevent hydration mismatch
  if (!isClient) {
    return (
      <div 
        className={className}
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#fafafa',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ color: '#666' }}>Loading 3D Viewer...</div>
      </div>
    )
  }

  return (
     // @ts-ignore - model-viewer is a custom element
    <model-viewer
      ref={modelViewerRef as any}
      src={src}
      alt={alt}
      ar
      ar-modes="webxr scene-viewer quick-look"
      camera-controls={cameraControls}
      auto-rotate={autoRotate}
      shadow-intensity="1"
      exposure="1"
      loading="eager"
      reveal="auto"
      className={className}
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#fafafa',
      }}
    />
  )
}

