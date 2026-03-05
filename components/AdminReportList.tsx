'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Report {
  id: string
  slug: string
  title: string
  createdAt: string
  versions: { version: number }[]
}

export function AdminReportList() {
  const [reports, setReports] = useState<Report[]>([])

  useEffect(() => {
    fetch('/api/reports')
      .then(r => r.json())
      .then(data => setReports(data.reports))
  }, [])

  const handleDelete = async (slug: string) => {
    if (!confirm('确定要删除这个报告吗？')) return

    await fetch(`/api/reports/${slug}`, { method: 'DELETE' })
    setReports(reports.filter(r => r.slug !== slug))
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">报告管理</h2>
        <Link
          href="/admin/upload"
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md"
        >
          上传新报告
        </Link>
      </div>

      <div className="space-y-2">
        {reports.map(report => (
          <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h3 className="font-semibold">{report.title}</h3>
              <p className="text-sm text-muted-foreground">
                /report/{report.slug} · {report.versions.length} 个版本
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/report/${report.slug}`}
                className="px-3 py-1 border rounded-md text-sm"
                target="_blank"
              >
                查看
              </Link>
              <button
                onClick={() => handleDelete(report.slug)}
                className="px-3 py-1 bg-red-500 text-white rounded-md text-sm"
              >
                删除
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
