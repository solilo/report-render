'use client'

import { useEffect, useRef, useState } from 'react'

interface HtmlRendererProps {
  html: string
}

export function HtmlRenderer({ html }: HtmlRendererProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [iframeUrl, setIframeUrl] = useState<string | null>(null)

  useEffect(() => {
    // Create a blob URL for the HTML content
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    setIframeUrl(url)

    // Cleanup function
    return () => {
      if (url) {
        URL.revokeObjectURL(url)
      }
    }
  }, [html])

  return (
    <iframe
      ref={iframeRef}
      src={iframeUrl || ''}
      className="w-full border-0 rounded-2xl"
      style={{ height: 'calc(100vh - 200px)', minHeight: '800px' }}
      title="Report Content"
    />
  )
}
