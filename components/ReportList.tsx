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
  tagsToReports: Array<{ tag: { name: string; color?: string } }>
}

export function ReportList() {
  const [reports, setReports] = useState<Report[]>([])
  const [filter, setFilter] = useState('')

  useEffect(() => {
    fetch('/api/reports')
      .then(r => r.json())
      .then(data => setReports(data.reports))
  }, [])

  const filtered = reports.filter(r =>
    r.title.toLowerCase().includes(filter.toLowerCase()) ||
    r.description?.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <input
        type="search"
        placeholder="搜索报告..."
        value={filter}
        onChange={e => setFilter(e.target.value)}
        className="w-full max-w-md px-4 py-2 border rounded-md mb-6 bg-background"
      />
      <div className="grid gap-4">
        {filtered.map(report => (
          <Link key={report.id} href={`/report/${report.slug}`}>
            <div className="p-4 border rounded-lg hover:bg-muted cursor-pointer transition-colors">
              <h2 className="text-xl font-semibold">{report.title}</h2>
              {report.description && (
                <p className="text-muted-foreground mt-2">{report.description}</p>
              )}
              {report.project && (
                <p className="text-sm text-muted-foreground mt-2">
                  项目: {report.project.name}
                </p>
              )}
              <div className="flex gap-2 mt-3">
                {report.tagsToReports.map(({ tag }) => (
                  <span key={tag.name} className="text-xs px-2 py-1 bg-secondary rounded-md">
                    {tag.name}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
