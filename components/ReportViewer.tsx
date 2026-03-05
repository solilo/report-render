'use client'

import { useEffect, useState } from 'react'
import { MarkdownRenderer } from './MarkdownRenderer'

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
  const [report, setReport] = useState<Report | null>(null)
  const [currentVersion, setCurrentVersion] = useState<number | null>(null)

  useEffect(() => {
    fetch(`/api/reports/${slug}`)
      .then(r => r.json())
      .then(data => {
        setReport(data.report)
        setCurrentVersion(data.report.versions[0]?.version)
      })
  }, [slug])

  if (!report) return <div>加载中...</div>

  const version = report.versions.find(v => v.version === currentVersion)

  return (
    <div>
      <div className="flex justify-between items-start mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold">{report.title}</h1>
          {report.description && (
            <p className="text-muted-foreground mt-2">{report.description}</p>
          )}
        </div>
        <select
          value={currentVersion || ''}
          onChange={(e) => setCurrentVersion(Number(e.target.value))}
          className="px-3 py-2 border rounded-md bg-background"
        >
          {report.versions.map(v => (
            <option key={v.id} value={v.version}>
              版本 {v.version} - {new Date(v.createdAt).toLocaleString()}
            </option>
          ))}
        </select>
      </div>

      {version && (
        <div className="prose dark:prose-invert max-w-none">
          <MarkdownRenderer content={version.content} contentType={version.contentType as any} />
        </div>
      )}
    </div>
  )
}
