'use client'

import { useState, useRef } from 'react'

interface DropZoneProps {
  onUploadSuccess: () => void
}

export function DropZone({ onUploadSuccess }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    if (isUploading) return

    setIsUploading(true)
    try {
      const text = await file.text()
      let title = file.name.replace(/\.(md|html)$/i, '')

      const contentType = text.includes('<!DOCTYPE') || text.includes('<html') ? 'html' : 'markdown'

      // Extract title based on content type
      if (contentType === 'html') {
        // Try to extract from <title> tag
        const titleMatch = text.match(/<title[^>]*>(.*?)<\/title>/i)
        if (titleMatch && titleMatch[1].trim()) {
          title = titleMatch[1].trim()
        } else {
          // Try to extract from first <h1> tag
          const h1Match = text.match(/<h1[^>]*>(.*?)<\/h1>/i)
          if (h1Match && h1Match[1].trim()) {
            // Strip HTML tags from h1 content
            title = h1Match[1].replace(/<[^>]+>/g, '').trim()
          }
        }
      } else {
        // For Markdown, try to extract first # heading
        const match = text.match(/^#\s+(.+)$/m)
        if (match) title = match[1]
      }

      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content: text, contentType }),
      })

      if (res.ok) {
        onUploadSuccess()
      } else {
        alert('上传失败，请重试')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('上传失败，请重试')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    if (isUploading) return

    const file = e.dataTransfer.files[0]
    if (file && (file.name.endsWith('.md') || file.name.endsWith('.html'))) {
      handleFile(file)
    } else {
      alert('请上传 .md 或 .html 文件')
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleClick = () => {
    if (!isUploading) {
      fileInputRef.current?.click()
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isUploading) return

    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
      className={`
        relative bg-white border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200
        ${isDragging ? 'border-[#4285f4] bg-[#e8f0fe] scale-[1.01]' : 'border-[#dadce0] hover:border-[#4285f4] hover:bg-[#f8f9fa]'}
        ${isUploading ? 'opacity-70 cursor-wait' : ''}
      `}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.html"
        className="hidden"
        onChange={handleFileChange}
        disabled={isUploading}
      />

      {/* Icon */}
      <div className="mb-6">
        {isUploading ? (
          <div className="w-20 h-20 mx-auto flex items-center justify-center">
            <svg className="w-12 h-12 text-[#4285f4] animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
        ) : (
          <div className="w-20 h-20 mx-auto bg-[#f1f3f4] rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-[#5f6368]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
        )}
      </div>

      {/* Title */}
      <h3 className="text-lg text-[#202124] mb-2 font-medium">
        {isUploading ? '上传中...' : '拖拽文件到此处上传'}
      </h3>

      {/* Subtitle */}
      <p className="text-sm text-[#5f6368]">
        支持 .md 和 .html 格式，或点击选择文件
      </p>

      {/* File type indicators */}
      <div className="mt-6 flex justify-center gap-3">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#f1f3f4] text-xs text-[#5f6368]">
          .md
        </span>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#f1f3f4] text-xs text-[#5f6368]">
          .html
        </span>
      </div>
    </div>
  )
}
