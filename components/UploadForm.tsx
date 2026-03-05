'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

export function UploadForm() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [project, setProject] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const handleFile = async (file: File) => {
    const text = await file.text()
    const ext = file.name.split('.').pop()
    setTitle(file.name.replace(/\.(md|html)$/i, ''))
    setContent(text)

    // 尝试提取第一个 # 标题
    const match = text.match(/^#\s+(.+)$/m)
    if (match) setTitle(match[1])
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleSubmit = async () => {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        content,
        contentType: content.includes('<!DOCTYPE') || content.includes('<html') ? 'html' : 'markdown',
        description,
        projectName: project || undefined,
        tags: tags ? tags.split(',').map(t => t.trim()) : [],
      }),
    })

    if (res.ok) {
      const { report } = await res.json()
      router.push(`/report/${report.slug}`)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-8 text-center mb-6 cursor-pointer transition-colors ${
          isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
        }`}
      >
        <p className="text-lg mb-2">拖拽文件到这里或点击选择</p>
        <p className="text-sm text-muted-foreground">支持 .md 和 .html 文件</p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.html"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">标题</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border rounded-md bg-background"
            placeholder="报告标题"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">内容</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={15}
            className="w-full px-3 py-2 border rounded-md font-mono text-sm bg-background"
            placeholder="粘贴 Markdown 或 HTML 内容..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">描述（可选）</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border rounded-md bg-background"
            placeholder="简短描述"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">项目（可选）</label>
          <input
            value={project}
            onChange={(e) => setProject(e.target.value)}
            className="w-full px-3 py-2 border rounded-md bg-background"
            placeholder="项目名称"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">标签（可选，逗号分隔）</label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full px-3 py-2 border rounded-md bg-background"
            placeholder="AI, 调研, 2024"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={!title || !content}
          className="w-full py-2 bg-primary text-primary-foreground rounded-md disabled:opacity-50"
        >
          创建报告
        </button>
      </div>
    </div>
  )
}
