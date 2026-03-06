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
    <div className="h-[calc(100vh-120px)] flex flex-col">
      {/* 上半部分：拖拽上传区域 (40%) */}
      <div className="flex-[4] p-6">
        <DropZone onUploadSuccess={handleUploadSuccess} />
      </div>

      {/* 下半部分：报告列表 (60%) */}
      <div className="flex-[6] px-6 pb-6 overflow-auto">
        <div className="h-full flex flex-col">
          <h2 className="text-2xl font-bold mb-4">报告列表</h2>
          <div className="flex-1 overflow-auto">
            <ReportListSimple key={refreshKey} />
          </div>
        </div>
      </div>
    </div>
  )
}
