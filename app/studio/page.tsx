'use client'

import { useState, useRef, useEffect } from 'react'
import ThreeGenerator from '@/components/ThreeGenerator'
import { toast } from 'react-toastify'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface ModelData {
  objects?: Array<{
    type: string
    params: any
    color: string
    position: [number, number, number]
    rotation: [number, number, number]
    scale: [number, number, number]
    description?: string
  }>
  summary?: string
}

export default function StudioPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [modelData, setModelData] = useState<ModelData | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setLoading(true)

    // Add user message
    const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }]
    setMessages(newMessages)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          conversationHistory: messages,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Request failed')
      }

      // Add assistant reply
      setMessages([...newMessages, { role: 'assistant', content: result.message }])

      // If model data exists, update preview
      if (result.modelData && result.modelData.objects) {
        setModelData(result.modelData)
        toast.success(`3D model generated! (${result.modelData.objects.length} objects)`, { 
          autoClose: 2000 
        })
      }
    } catch (error: any) {
      console.error('Chat error:', error)
      toast.error(error.message || 'Generation failed, please try again')
      // Remove user message so they can resend
      setMessages(messages)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    setMessages([])
    setModelData(null)
    toast.info('Chat cleared', { autoClose: 1500 })
  }

  const exportModel = () => {
    if (!modelData?.objects) {
      toast.warning('No model to export')
      return
    }

    toast.info('Exporting model...')
    // Here you can add logic to export as GLB file
    toast.success('Export feature in development...')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-4 md:py-8">
        {/* Header */}
        <header className="mb-4 md:mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">
                🎨 AI 3D Studio
              </h1>
              <p className="text-gray-700 text-sm md:text-base">
                Generate 3D models through conversation
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={clearChat}
                className="bg-gray-200/60 hover:bg-gray-300/70 text-gray-900 font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
              >
                Clear Chat
              </button>
              <a
                href="/"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
              >
                Back to Home
              </a>
            </div>
          </div>
        </header>

        <div className="grid lg:grid-cols-2 gap-4 md:gap-6">
          {/* Left: 3D Preview */}
          <div className="order-2 lg:order-1">
            <div className="bg-gray-50/90 rounded-2xl shadow-xl border border-gray-200/60 p-4 md:p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg md:text-xl font-semibold text-gray-900">
                  3D Preview
                </h2>
                {modelData?.objects && (
                  <button
                    onClick={exportModel}
                    className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    Export Model
                  </button>
                )}
              </div>
              
              <div className="rounded-xl bg-gray-100/50 aspect-[3/4] lg:aspect-square relative border border-gray-200/50">
                <div className="absolute inset-0 w-full h-full">
                  <ThreeGenerator modelData={modelData} className="w-full h-full" />
                </div>
                {!modelData?.objects && (
                  <div className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none" style={{ zIndex: 1 }}>
                      <div className="text-center text-gray-600">
                      <div className="text-6xl mb-4">🎨</div>
                      <p className="text-lg mb-2">Start Creating</p>
                      <p className="text-sm">Describe the 3D model you want in the chat on the right</p>
                      <div className="mt-6 text-left max-w-xs mx-auto space-y-2 text-xs">
                        <p className="text-gray-700">💡 Examples:</p>
                        <p className="text-gray-600">• Create a blue cube</p>
                        <p className="text-gray-600">• Make a red sphere</p>
                        <p className="text-gray-600">• Generate a table</p>
                        <p className="text-gray-600">• Create a robot</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {modelData?.summary && (
                <div className="mt-4 bg-gray-100/40 rounded-lg p-3 border border-gray-200/50">
                  <p className="text-gray-700 text-sm">
                    <span className="font-semibold">Description:</span> {modelData.summary}
                  </p>
                </div>
              )}

              {/* Object count info */}
              {modelData?.objects && (
                <div className="mt-4 bg-gray-100/50 rounded-lg p-3 border border-gray-200/50">
                  <p className="text-gray-600 text-xs">
                    📊 Generated {modelData.objects.length} objects
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Chat Interface */}
          <div className="order-1 lg:order-2">
            <div className="bg-gray-50/90 rounded-2xl shadow-xl border border-gray-200/60 p-4 md:p-6 flex flex-col h-[500px] lg:h-[600px]">
              <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-4">
                💬 AI Assistant
              </h2>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto mb-4 space-y-3 pr-2">
                {messages.length === 0 ? (
                  <div className="text-center text-gray-600 mt-8">
                    <p className="mb-2">👋 Hello! I'm an AI 3D Assistant</p>
                    <p className="text-sm">Tell me what kind of 3D model you want to create</p>
                  </div>
                ) : (
                  messages.map((msg, index) => (
                    <div
                      key={index}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-3 ${
                          msg.role === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100/60 text-gray-900 border border-gray-200/50'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                      </div>
                    </div>
                  ))
                )}
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100/60 rounded-lg p-3 border border-gray-200/50">
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-500"></div>
                        <p className="text-sm text-gray-700">AI thinking...</p>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Box */}
              <div className="flex gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Describe the 3D model you want..."
                  className="flex-1 bg-gray-50 border border-gray-300/60 text-gray-900 px-4 py-3 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  rows={2}
                  disabled={loading}
                />
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || loading}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200/60 disabled:cursor-not-allowed text-white font-semibold px-6 rounded-lg transition-colors"
                >
                  {loading ? '...' : 'Send'}
                </button>
              </div>

              {/* Tips */}
              {messages.length === 0 && (
                <div className="mt-4 bg-gray-100/50 border border-gray-300/50 rounded-lg p-3">
                  <p className="text-gray-900 text-xs">
                    💡 <span className="font-semibold">Tip:</span>
                    The more detailed your description, the more accurate the generated model. You can specify color, size, shape, etc.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* API Key Notice */}
        {!process.env.NEXT_PUBLIC_HAS_OPENAI_KEY && (
          <div className="mt-6 bg-gray-100/60 border border-gray-300/60 rounded-lg p-4">
            <p className="text-gray-900 text-sm">
              ⚠️ <span className="font-semibold">Note:</span>
              You need to configure OPENAI_API_KEY in the .env file to use this feature.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

