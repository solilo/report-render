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
    <div className="min-h-[calc(100vh-120px)] flex flex-col lg:flex-row gap-6 p-6">
      {/* 左侧/上方：拖拽上传区域 */}
      <div className="lg:flex-[4] lg:max-w-[40%]">
        <DropZone onUploadSuccess={handleUploadSuccess} />
      </div>

      {/* 右侧/下方：报告列表 */}
      <div className="lg:flex-[6] flex flex-col overflow-auto">
        <h2 className="text-2xl font-bold mb-4">报告列表</h2>
        <div className="flex-1 overflow-auto">
          <ReportListSimple key={refreshKey} />
        </div>
      </div>
    </div>
  )
}
