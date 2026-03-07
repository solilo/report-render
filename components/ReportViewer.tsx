'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { MarkdownRenderer } from './MarkdownRenderer'
import { HtmlRenderer } from './HtmlRenderer'

interface Version {
  id: string
  version: number
  content: string
  contentType: string
  createdAt: string
}

interface Report {
  id: string
  slug: string
  title: string
  description?: string
  versions: Version[]
}

export function ReportViewer({ slug }: { slug: string }) {
  const router = useRouter()
  const [report, setReport] = useState<Report | null>(null)
  const [currentVersion, setCurrentVersion] = useState<number | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    fetchReport()
  }, [slug])

  const fetchReport = () => {
    fetch(`/api/reports/${slug}`)
      .then(r => r.json())
      .then(data => {
        setReport(data.report)
        setCurrentVersion(data.report.versions[0]?.version)
      })
  }

  const handleDelete = async () => {
    if (isDeleting) return

    const password = prompt('请输入管理员密码：')
    if (!password) return

    setIsDeleting(true)
    try {
      const res = await fetch(`/api/reports/${slug}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminPassword: password }),
      })

      if (res.ok) {
        alert('删除成功')
        router.push('/')
      } else {
        const data = await res.json().catch(() => ({}))
        alert(data.error || '密码错误，无法删除')
      }
    } catch (error) {
      alert('删除失败，请重试')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleUpload = async (file: File) => {
    if (isUploading) return

    setIsUploading(true)
    try {
      const text = await file.text()
      const contentType = text.includes('<!DOCTYPE') || text.includes('<html') ? 'html' : 'markdown'

      const res = await fetch(`/api/reports/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text, contentType, commitMsg: '更新内容' }),
      })

      if (res.ok) {
        alert('上传成功')
        setIsEditing(false)
        fetchReport()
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
      handleUpload(file)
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleUpload(file)
  }

  if (!report) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <svg className="w-12 h-12 mx-auto text-[#4285f4] animate-spin mb-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <p className="text-[#5f6368]">加载中...</p>
      </div>
    </div>
  )

  const version = report.versions.find(v => v.version === currentVersion)

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      {/* Sticky header bar with report info */}
      <div className="sticky top-0 z-40 bg-white border-b border-[#dadce0] shadow-sm">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 py-3" style={{ maxWidth: '1600px' }}>
          <div className="flex items-center gap-4">
            {/* Back button */}
            <button
              onClick={() => router.push('/')}
              className="flex-shrink-0 p-2 hover:bg-[#f1f3f4] rounded-full transition-colors"
              title="返回列表"
            >
              <svg className="w-5 h-5 text-[#5f6368]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>

            {/* Report title */}
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl font-medium text-[#202124] truncate">
                {report.title}
              </h1>
            </div>

            {/* Version info */}
            {version && (
              <div className="hidden sm:flex items-center gap-2 text-sm text-[#5f6368]">
                <span>v{version.version}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2">
              {/* Version selector */}
              {report.versions.length > 1 && (
                <select
                  value={currentVersion || ''}
                  onChange={(e) => setCurrentVersion(Number(e.target.value))}
                  className="px-3 py-1.5 bg-white border border-[#dadce0] rounded-full text-[#202124] text-xs focus:outline-none focus:border-[#4285f4] focus:ring-1 focus:ring-[#4285f4]"
                >
                  {report.versions.map(v => (
                    <option key={v.id} value={v.version}>
                      版本 {v.version}
                    </option>
                  ))}
                </select>
              )}

              {/* Edit button */}
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 hover:bg-[#f1f3f4] rounded-full transition-colors"
                title="编辑"
              >
                <svg className="w-5 h-5 text-[#5f6368]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>

              {/* Delete button */}
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="p-2 hover:bg-red-50 rounded-full transition-colors"
                title={isDeleting ? '删除中...' : '删除'}
              >
                <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6" style={{ maxWidth: '1600px' }}>
        {version && (
          version.contentType === 'html' ? (
            <HtmlRenderer html={version.content} />
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-[#dadce0] p-6 sm:p-8">
              <MarkdownRenderer content={version.content} contentType={version.contentType as any} />
            </div>
          )
        )}
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => !isUploading && setIsEditing(false)}
          />

          {/* Modal content */}
          <div className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl text-[#202124] font-medium">
                上传新版本
              </h2>
              {!isUploading && (
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-[#5f6368] hover:text-[#202124] transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            {/* Drop zone */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`
                relative bg-[#f8f9fa] border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200
                ${isDragging ? 'border-[#4285f4] bg-[#e8f0fe] scale-[1.01]' : 'border-[#dadce0] hover:border-[#4285f4] hover:bg-[#f1f3f4]'}
                ${isUploading ? 'opacity-70 cursor-wait' : ''}
              `}
            >
              <input
                type="file"
                accept=".md,.html"
                className="hidden"
                id="file-upload"
                onChange={handleFileSelect}
                disabled={isUploading}
              />
              <label htmlFor="file-upload" className={`cursor-pointer ${isUploading ? 'pointer-events-none' : ''}`}>
                {/* Icon */}
                <div className="mb-4">
                  {isUploading ? (
                    <svg className="w-12 h-12 mx-auto text-[#4285f4] animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                  ) : (
                    <div className="w-16 h-16 mx-auto bg-white rounded-full flex items-center justify-center shadow-sm">
                      <svg className="w-8 h-8 text-[#4285f4]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Title */}
                <p className="text-base text-[#202124] font-medium mb-2">
                  {isUploading ? '上传中...' : '拖拽文件到此处上传'}
                </p>

                {/* Subtitle */}
                <p className="text-sm text-[#5f6368]">
                  支持 .md 和 .html 格式
                </p>
              </label>
            </div>

            {/* Footer */}
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => !isUploading && setIsEditing(false)}
                disabled={isUploading}
                className="google-btn google-btn-secondary"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
