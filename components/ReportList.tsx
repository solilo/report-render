'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Report {
  id: string
  slug: string
  title: string
  description?: string
  createdAt: string
  project?: { name: string }
  tags: Array<{ tag: { name: string; color?: string } }>
}

export function ReportList() {
  const [reports, setReports] = useState<Report[]>([])
  const [filter, setFilter] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    fetch('/api/reports')
      .then(r => r.json())
      .then(data => setReports(data.reports))

    fetch('/api/admin/auth')
      .then(r => r.json())
      .then(data => setIsLoggedIn(data.authenticated))
  }, [])

  const filtered = reports.filter(r =>
    r.title.toLowerCase().includes(filter.toLowerCase()) ||
    r.description?.toLowerCase().includes(filter.toLowerCase())
  )

  const handleDelete = async (slug: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const password = prompt('请输入管理员密码：')
    if (!password) return

    const res = await fetch(`/api/reports/${slug}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminPassword: password }),
    })

    if (res.ok) {
      setReports(reports.filter(r => r.slug !== slug))
    } else {
      alert('密码错误')
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <input
          type="search"
          placeholder="搜索报告..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="w-full max-w-md px-4 py-2 border rounded"
        />
        <Link
          href="/upload"
          className="px-4 py-2 bg-primary text-primary-foreground rounded"
        >
          上传报告
        </Link>
      </div>
      <div className="grid gap-4">
        {filtered.map(report => (
          <Link key={report.id} href={`/report/${report.slug}`} className="block">
            <div className="p-4 border rounded hover:bg-muted cursor-pointer relative">
              <h2 className="text-xl font-semibold">{report.title}</h2>
              {report.description && (
                <p className="text-muted-foreground mt-2">{report.description}</p>
              )}
              <div className="flex gap-2 mt-3">
                {report.tags.map(({ tag }) => (
                  <span key={tag.name} className="text-xs px-2 py-1 bg-secondary rounded">
                    {tag.name}
                  </span>
                ))}
              </div>
              {isLoggedIn && (
                <button
                  onClick={(e) => handleDelete(report.slug, e)}
                  className="absolute top-4 right-4 px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                >
                  删除
                </button>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
