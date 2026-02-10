declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': ModelViewerElement
    }
  }
}

interface ModelViewerElement extends React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> {
  src?: string
  alt?: string
  ar?: boolean
  'ar-modes'?: string
  'camera-controls'?: boolean
  'auto-rotate'?: boolean
  'shadow-intensity'?: string | number
  'exposure'?: string | number
  'environment-image'?: string
  loading?: 'auto' | 'lazy' | 'eager'
  reveal?: 'auto' | 'interaction' | 'manual'
  'disable-zoom'?: boolean
  'interaction-prompt'?: string
  'interaction-prompt-threshold'?: string | number
  poster?: string
}

export {}

