# 首页重新设计实施计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**目标：** 重新设计首页布局，上半部分是拖拽上传区域（40%），下半部分是报告列表（60%，显示标题和时间）

**架构：** 修改 `app/(public)/page.tsx` 页面组件，拆分为拖拽上传区域组件和报告列表组件。拖拽文件后直接调用 API 创建报告，成功后刷新列表并显示提示。

**技术栈：** Next.js 14, React hooks (useState, useEffect), Tailwind CSS

---

## Task 1: 创建拖拽上传区域组件

**文件：**
- 创建: `components/DropZone.tsx`

**步骤 1: 创建组件文件**

创建拖拽上传区域组件，支持以下功能：
- 大尺寸虚线边框
- 拖拽视觉反馈（颜色变化）
- 点击触发文件选择
- 拖拽文件后自动上传

```typescript
'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

interface DropZoneProps {
  onUploadSuccess: () => void
}

export function DropZone({ onUploadSuccess }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const handleFile = async (file: File) => {
    const text = await file.text()
    const ext = file.name.split('.'.pop())
    let title = file.name.replace(/\.(md|html)$/i, '')

    // 尝试提取第一个 # 标题
    const match = text.match(/^#\s+(.+)$/m)
    if (match) title = match[1]

    const contentType = text.includes('<!DOCTYPE') || text.includes('<html') ? 'html' : 'markdown'

    setIsUploading(true)
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, content: text, contentType }),
    })

    setIsUploading(false)

    if (res.ok) {
      const { report } = await res.json()
      alert('上传成功！')
      onUploadSuccess()
    } else {
      alert('上传失败，请重试')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && (file.name.endsWith('.md') || file.name.endsWith('.html'))) {
      handleFile(file)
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

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
      className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${
        isDragging ? 'border-primary bg-primary/10 scale-[1.02]' : 'border-muted-foreground/30 hover:border-primary/50'
      } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.html"
        className="hidden"
        onChange={handleFileChange}
        disabled={isUploading}
      />
      <div className="space-y-3">
        <div className="text-4xl">📄</div>
        <p className="text-xl font-medium">
          {isUploading ? '上传中...' : '拖拽 Markdown/HTML 文件到这里上传'}
        </p>
        <p className="text-sm text-muted-foreground">或点击选择文件</p>
      </div>
    </div>
  )
}
```

**步骤 2: 验证组件创建成功**

运行: `ls -la components/DropZone.tsx`
期望: 文件存在

**步骤 3: 提交**

```bash
git add components/DropZone.tsx
git commit -m "feat: create DropZone component for drag-and-drop upload"
```

---

## Task 2: 创建报告列表组件

**文件：**
- 创建: `components/ReportListSimple.tsx`

**步骤 1: 创建简洁报告列表组件**

创建只显示标题和时间的报告列表组件：

```typescript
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
      .then(r => r.json())
      .then(data => setReports(data.reports))
  }

  useEffect(() => {
    fetchReports()

    fetch('/api/admin/auth')
      .then(r => r.json())
      .then(data => setIsLoggedIn(data.authenticated))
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
```

**步骤 2: 验证组件创建成功**

运行: `ls -la components/ReportListSimple.tsx`
期望: 文件存在

**步骤 3: 提交**

```bash
git add components/ReportListSimple.tsx
git commit -m "feat: create ReportListSimple component with title and time only"
```

---

## Task 3: 重构首页使用新布局

**文件：**
- 修改: `app/(public)/page.tsx`

**步骤 1: 修改首页组件**

将首页改为上下布局：上半部分拖拽区（40%），下半部分列表（60%）：

```typescript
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
```

**步骤 2: 验证页面修改成功**

运行: `cat app/\(public\)/page.tsx`
期望: 看到新的布局代码

**步骤 3: 提交**

```bash
git add 'app/(public)/page.tsx'
git commit -m "feat: redesign homepage with 40/60 split layout"
```

---

## Task 4: 优化移动端响应式

**文件：**
- 修改: `app/(public)/page.tsx`

**步骤 1: 添加移动端适配**

在小屏幕上改为垂直堆叠布局：

```typescript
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
```

**步骤 2: 测试响应式布局**

启动开发服务器（如果未运行）: `npm run dev`
访问: `http://localhost:3000`
验证: 桌面端是左右布局，移动端是上下堆叠

**步骤 3: 提交**

```bash
git add 'app/(public)/page.tsx'
git commit -m "feat: add responsive layout for mobile devices"
```

---

## Task 5: 更新 API 路由支持简化上传

**文件：**
- 检查: `app/api/reports/route.ts`

**步骤 1: 验证 API 支持**

检查现有 POST 路由是否支持只传必需字段（title, content, contentType）：

运行: `cat app/api/reports/route.ts | grep -A 20 "export async function POST"`

期望确认: API 接受 title, content, contentType，其他字段为可选

**步骤 2: 测试 API 端点**

测试直接上传（无需可选字段）：

```bash
curl -X POST http://localhost:3000/api/reports \
  -H "Content-Type: application/json" \
  -d '{"title":"测试报告","content":"# 测试内容","contentType":"markdown"}'
```

期望: 返回创建的报告对象包含 slug

**步骤 3: 如果测试失败，修改 API**

如果 API 要求必填可选字段，修改 `app/api/reports/route.ts` 使 description, projectName, tags 为可选。

---

## Task 6: 最终测试和验证

**步骤 1: 启动开发服务器**

```bash
npm run dev
```

**步骤 2: 测试拖拽上传**

1. 访问 `http://localhost:3000`
2. 创建一个测试 markdown 文件
3. 拖拽文件到上传区域
4. 验证: 成功提示显示，报告列表刷新

**步骤 3: 测试列表点击**

1. 点击报告列表项
2. 验证: 跳转到报告详情页

**步骤 4: 测试搜索**

1. 在搜索框输入关键词
2. 验证: 列表正确过滤

**步骤 5: 测试响应式**

1. 调整浏览器窗口大小
2. 验证: 移动端布局正确切换

**步骤 6: 最终提交**

```bash
git add -A
git commit -m "test: complete homepage redesign testing"
```

---

## 完成标准

- [ ] 首页显示拖拽上传区域（占桌面端40%宽度）
- [ ] 首页显示报告列表（占桌面端60%宽度）
- [ ] 拖拽文件后直接创建报告，无需跳转
- [ ] 报告列表只显示标题和时间
- [ ] 点击列表项跳转到详情页
- [ ] 搜索功能正常工作
- [ ] 移动端响应式布局正确
- [ ] 上传成功后列表自动刷新
