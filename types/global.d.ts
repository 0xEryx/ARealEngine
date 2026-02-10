// Global type declarations

declare module '@google/model-viewer' {
  // Model viewer types will be loaded from the package when installed
}

declare module 'qrcode' {
  export function toDataURL(
    text: string,
    options?: {
      width?: number
      margin?: number
      color?: {
        dark?: string
        light?: string
      }
    }
  ): Promise<string>
}

// Extend window object if needed
interface Window {
  // Add any global window properties here
}

