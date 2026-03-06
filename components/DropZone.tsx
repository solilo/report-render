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
    // Prevent race condition
    if (isUploading) return

    setIsUploading(true)
    try {
      const text = await file.text()
      let title = file.name.replace(/\.(md|html)$/i, '')

      // Try to extract first # heading
      const match = text.match(/^#\s+(.+)$/m)
      if (match) title = match[1]

      const contentType = text.includes('<!DOCTYPE') || text.includes('<html') ? 'html' : 'markdown'

      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content: text, contentType }),
      })

      if (res.ok) {
        alert('上传成功！')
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

    // Prevent race condition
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
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Prevent race condition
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
      className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${
        isDragging ? 'border-primary bg-primary/10 scale-[1.02]' : 'border-muted-foreground/30 hover:border-primary/50'
      } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.html"
        className="hidden"
        onChange={handleFileChange}
        disabled={isUploading}
      />
      <div className="space-y-3">
        <div className="text-4xl">📄</div>
        <p className="text-xl font-medium">
          {isUploading ? '上传中...' : '拖拽 Markdown/HTML 文件到这里上传'}
        </p>
        <p className="text-sm text-muted-foreground">或点击选择文件</p>
      </div>
    </div>
  )
}
