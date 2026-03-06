'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Report {
  id: string
  slug: string
  title: string
  createdAt: string
}

export function ReportListSimple() {
  const [reports, setReports] = useState<Report[]>([])
  const [filter, setFilter] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const fetchReports = () => {
    fetch('/api/reports')
      .then(r => {
        if (!r.ok) throw new Error('Failed to fetch reports')
        return r.json()
      })
      .then(data => setReports(data.reports || []))
      .catch(err => {
        console.error('Error fetching reports:', err)
        setReports([])
      })
  }

  useEffect(() => {
    fetchReports()

    fetch('/api/admin/auth')
      .then(r => r.json())
      .then(data => setIsLoggedIn(data.authenticated))
      .catch(err => {
        console.error('Error checking auth:', err)
        setIsLoggedIn(false)
      })
  }, [])

  const filtered = reports.filter(r =>
    r.title.toLowerCase().includes(filter.toLowerCase())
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
      fetchReports()
    } else {
      alert('密码错误')
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-4">
      <input
        type="search"
        placeholder="搜索报告..."
        value={filter}
        onChange={e => setFilter(e.target.value)}
        className="w-full px-4 py-2 border rounded"
      />
      <div className="border rounded divide-y">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            暂无报告，拖拽文件到上方上传
          </div>
        ) : (
          filtered.map(report => (
            <Link
              key={report.id}
              href={`/report/${report.slug}`}
              className="block hover:bg-muted/50 transition-colors group relative"
            >
              <div className="px-4 py-3 flex justify-between items-center">
                <span className="font-medium truncate flex-1">{report.title}</span>
                <span className="text-sm text-muted-foreground ml-4 whitespace-nowrap">
                  {formatDate(report.createdAt)}
                </span>
                {isLoggedIn && (
                  <button
                    onClick={(e) => handleDelete(report.slug, e)}
                    className="ml-4 px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    删除
                  </button>
                )}
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
