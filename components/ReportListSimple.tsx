'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Version {
  version: number
  createdAt: string
  contentType: 'markdown' | 'html'
}

interface Report {
  id: string
  slug: string
  title: string
  createdAt: string
  versions: Version[]
}

export function ReportListSimple() {
  const [reports, setReports] = useState<Report[]>([])
  const [filter, setFilter] = useState('')

  const fetchReports = () => {
    fetch('/api/reports')
      .then(r => {
        if (!r.ok) throw new Error('Failed to fetch reports')
        return r.json()
      })
      .then(data => {
        const sorted = (data.reports || []).sort((a: Report, b: Report) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        setReports(sorted)
      })
      .catch(err => {
        console.error('Error fetching reports:', err)
        setReports([])
      })
  }

  useEffect(() => {
    fetchReports()
  }, [])

  const filtered = reports.filter(r =>
    r.title.toLowerCase().includes(filter.toLowerCase())
  )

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

  const getLatestVersion = (report: Report) => {
    if (!report.versions || report.versions.length === 0) return null
    return report.versions.reduce((latest, v) =>
      v.version > latest.version ? v : latest
    )
  }

  return (
    <div className="flex flex-col">
      {/* Header with title and search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <h2 className="text-xl text-[#202124] font-medium">
            报告列表
          </h2>
          <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-[#e8f0fe] text-[#1a73e8] text-sm font-medium">
            {reports.length}
          </span>
        </div>
        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="w-5 h-5 text-[#5f6368]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="search"
            placeholder="搜索报告..."
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="google-input pl-10"
          />
        </div>
      </div>

      {/* Report count */}
      {filter && (
        <div className="mb-4 text-sm text-[#5f6368]">
          找到 {filtered.length} 个结果
        </div>
      )}

      {/* Report list */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <svg className="w-16 h-16 mx-auto text-[#dadce0] mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm text-[#5f6368]">
              {filter ? '没有找到匹配的报告' : '暂无报告，请上传文件'}
            </p>
          </div>
        ) : (
          filtered.map((report) => {
            const latestVersion = getLatestVersion(report)
            const showVersionBadge = latestVersion && latestVersion.version > 1

            return (
              <Link
                key={report.id}
                href={`/report/${report.slug}`}
                className="block group"
              >
                <div className="google-card p-4 hover:bg-[#f8f9fa]">
                  <div className="flex items-start justify-between gap-4">
                    {/* Title, date and version */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-[#202124] truncate group-hover:text-[#1a73e8] transition-colors">
                          {report.title}
                        </h3>
                        {latestVersion && (
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${
                            latestVersion.contentType === 'markdown'
                              ? 'bg-[#e6f4ea] text-[#1e8e3e]'
                              : 'bg-[#fce8e6] text-[#d93025]'
                          }`}>
                            {latestVersion.contentType === 'markdown' ? 'Markdown' : 'HTML'}
                          </span>
                        )}
                        {showVersionBadge && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#e8f0fe] text-[#1a73e8] text-xs font-medium whitespace-nowrap">
                            v{latestVersion.version}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-[#5f6368]">
                        <span>{formatDate(report.createdAt)}</span>
                        {showVersionBadge && (
                          <>
                            <span>·</span>
                            <span>{latestVersion.version} 个版本</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Arrow indicator */}
                    <div className="flex-shrink-0 text-[#dadce0] group-hover:text-[#1a73e8] transition-colors">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })
        )}
      </div>
    </div>
  )
}
