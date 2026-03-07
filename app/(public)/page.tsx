'use client'

import { DropZone } from '@/components/DropZone'
import { ReportListSimple } from '@/components/ReportListSimple'
import { useState } from 'react'

export default function HomePage() {
  const [refreshKey, setRefreshKey] = useState(0)

  const handleUploadSuccess = () => {
    setRefreshKey(prev => prev + 1)
  }

  return (
    <div className="min-h-screen">
      {/* Upload Section - Centered */}
      <div className="max-w-2xl mx-auto px-4 pt-8 pb-6">
        <DropZone onUploadSuccess={handleUploadSuccess} />
      </div>

      {/* Report List Section - Full Width */}
      <div className="px-4 pb-8">
        <div className="max-w-5xl mx-auto">
          <ReportListSimple key={refreshKey} />
        </div>
      </div>
    </div>
  )
}
