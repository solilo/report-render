# AI 调研报告渲染服务 - 实施计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 构建一个支持上传/更新 Markdown 或 HTML 的内容渲染服务，用于展示 AI 调研报告

**访问权限：**
- 默认首页展示报告列表 + 上传入口（无需登录）
- 任何人都可以上传报告（无需登录）
- 删除报告需要管理员密码

**Architecture:** Next.js 14 App Router 全栈应用，使用 Prisma ORM 支持 SQLite/MySQL 切换，完整 Markdown 渲染（LaTeX、Mermaid）

**Tech Stack:** Next.js 14, React, Tailwind CSS, Prisma, better-sqlite3/mysql2, react-markdown, KaTeX, Mermaid

---

## 前置准备

### Task 1: 初始化 Next.js 项目

**Files:**
- Create: `package.json`, `next.config.js`, `tsconfig.json`, `tailwind.config.ts`

**Step 1: 创建项目目录结构**

Run: `npm create next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*" --no-git`

Expected: 项目文件生成完成

**Step 2: 安装核心依赖**

Run: `npm install prisma @prisma/client better-sqlite3 mysql2 react-markdown remark-gfm rehype-katex remark-math mermaid`

Run: `npm install -D @types/better-sqlite3`

Expected: 依赖安装完成

**Step 3: 初始化 Prisma**

Run: `npx prisma init --datasource-provider sqlite`

Expected: 生成 `prisma/schema.prisma` 文件

**Step 4: Commit**

Run: `git add . && git commit -m "feat: initialize Next.js project with dependencies"`

---

### Task 2: 配置 Prisma 数据模型

**Files:**
- Create: `prisma/schema.prisma`
- Create: `lib/db.ts`

**Step 1: 编写 Prisma schema**

创建 `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Project {
  id        String   @id @default(cuid())
  name      String   @unique
  createdAt DateTime @default(now())
  reports   Report[]
  @@map("projects")
}

model Report {
  id          String    @id @default(cuid())
  slug        String    @unique
  title       String
  description String?
  projectId   String?
  project     Project?  @relation(fields: [projectId], references: [id])
  versions    Version[]
  _TagsToReports TagToReports[]
  isPublished Boolean   @default(true)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  @@index([projectId])
  @@index([createdAt])
  @@map("reports")
}

model Version {
  id          String   @id @default(cuid())
  reportId    String
  report      Report   @relation(fields: [reportId], references: [id], onDelete: Cascade)
  version     Int
  content     String
  contentType String
  commitMsg   String?
  createdAt   DateTime @default(now())
  @@unique([reportId, version])
  @@index([reportId])
  @@map("versions")
}

model Tag {
  id               String            @id @default(cuid())
  name             String            @unique
  color            String?
  _TagsToReports   TagToReports[]
  @@map("tags")
}

model TagToReports {
  tagId    String
  tag      Tag    @relation(fields: [tagId], references: [id], onDelete: Cascade)
  reportId String
  report   Report @relation(fields: [reportId], references: [id], onDelete: Cascade)
  @@id([tagId, reportId])
  @@map("tag_to_reports")
}
```

**Step 2: 创建数据库客户端**

创建 `lib/db.ts`:

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

**Step 3: 生成并迁移数据库**

Run: `npx prisma migrate dev --name init`

Expected: 数据库迁移完成，生成 `prisma/dev.db`

**Step 4: Commit**

Run: `git add . && git commit -m "feat: configure Prisma schema and database client"`

---

### Task 3: 配置环境变量和管理员设置

**Files:**
- Create: `.env.local`, `.env.example`
- Create: `lib/admin.config.ts`

**Step 1: 创建环境变量示例**

创建 `.env.example`:

```env
DATABASE_URL="file:./dev.db"
ADMIN_PASSWORD="admin123"
ADMIN_PASSWORD_HINT="默认密码: admin123"
```

**Step 2: 创建本地环境变量**

Run: `cp .env.example .env.local`

**Step 3: 创建管理员配置**

创建 `lib/admin.config.ts`:

```typescript
export const adminConfig = {
  password: process.env.ADMIN_PASSWORD || '',
  passwordHint: process.env.ADMIN_PASSWORD_HINT,
  sessionMaxAge: 60 * 60 * 24 * 7, // 7 days
}
```

**Step 4: Commit**

Run: `git add . && git commit -m "feat: configure environment variables and admin settings"`

---

### Task 4: 创建基础布局和 UI 组件

**Files:**
- Create: `app/layout.tsx`, `app/(public)/layout.tsx`
- Create: `components/ui/button.tsx`, `components/ui/input.tsx`, `components/ui/card.tsx`

**Step 1: 安装 shadcn/ui**

Run: `npx shadcn@latest init -y`

Run: `npx shadcn@latest add button input card badge tabs textarea select`

Expected: UI 组件生成完成

**Step 2: 创建公开页面布局**

创建 `app/(public)/layout.tsx`:

```typescript
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">AI 调研报告</h1>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  )
}
```

**Step 3: 更新根布局**

更新 `app/layout.tsx`，添加基本 HTML 结构

**Step 4: Commit**

Run: `git add . && git commit -m "feat: add layout and base UI components"`

---

## 工具函数

### Task 5: 实现 slug 生成工具

**Files:**
- Create: `lib/slug.ts`
- Test: `__tests__/lib/slug.test.ts`

**Step 1: 写测试**

创建 `__tests__/lib/slug.test.ts`:

```typescript
import { generateSlug, ensureUniqueSlug } from '@/lib/slug'
import { prisma } from '@/lib/db'

describe('generateSlug', () => {
  it('should convert filename to slug', () => {
    expect(generateSlug('AI调研报告_2024.md')).toBe('ai-diao-yan-bao-gao-2024')
  })

  it('should handle html files', () => {
    expect(generateSlug('research-report.html')).toBe('research-report')
  })

  it('should handle special characters', () => {
    expect(generateSlug('测试@#$%.md')).toBe('ce-shi')
  })
})
```

**Step 2: 运行测试（预期失败）**

Run: `npm test __tests__/lib/slug.test.ts`

Expected: FAIL - 模块不存在

**Step 3: 实现工具函数**

创建 `lib/slug.ts`:

```typescript
import pinyin from 'pinyin-pro'

export function generateSlug(filename: string): string {
  // 去除扩展名
  const name = filename.replace(/\.(md|html)$/i, '')

  // 转换为拼音并处理
  const slug = pinyin.pinyin(name, { toneType: 'none', type: 'array' })
    .flat()
    .join('-')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  return slug || 'untitled'
}

export async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  let slug = baseSlug
  let counter = 1

  while (await prisma.report.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${counter}`
    counter++
  }

  return slug
}
```

**Step 4: 安装依赖**

Run: `npm install pinyin-pro vitest @vitest/ui`

**Step 5: 配置 Vitest**

创建 `vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
  },
})
```

**Step 6: 运行测试**

Run: `npm test`

Expected: PASS

**Step 7: Commit**

Run: `git add . && git commit -m "feat: add slug generation utility"`

---

### Task 6: 实现 Markdown 渲染器

**Files:**
- Create: `components/MarkdownRenderer.tsx`
- Create: `app/(public)/report/[slug]/renderer.tsx`

**Step 1: 创建 Markdown 渲染组件**

创建 `components/MarkdownRenderer.tsx`:

```typescript
'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeRaw from 'rehype-raw'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import 'katex/dist/katex.min.css'

interface MarkdownRendererProps {
  content: string
  contentType: 'markdown' | 'html'
}

export function MarkdownRenderer({ content, contentType }: MarkdownRendererProps) {
  if (contentType === 'html') {
    return <div dangerouslySetInnerHTML={{ __html: content }} className="prose dark:prose-invert max-w-none" />
  }

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeKatex, rehypeRaw]}
      components={{
        code({ node, inline, className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '')
          return !inline && match ? (
            <SyntaxHighlighter style={vscDarkPlus} language={match[1]} PreTag="div">
              {String(children).replace(/\n$/, '')}
            </SyntaxHighlighter>
          ) : (
            <code className={className} {...props}>
              {children}
            </code>
          )
        },
      }}
    >
      {content}
    </ReactMarkdown>
  )
}
```

**Step 2: 安装依赖**

Run: `npm install react-syntax-highlighter @types/react-syntax-highlighter rehype-raw`

**Step 3: Commit**

Run: `git add . && git commit -m "feat: add Markdown renderer with syntax highlighting"`

---

## API 路由

### Task 7: 实现报告列表 API

**Files:**
- Create: `app/api/reports/route.ts`

**Step 1: 创建 GET /api/reports**

创建 `app/api/reports/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search')
  const tag = searchParams.get('tag')
  const project = searchParams.get('project')

  const where: any = { isPublished: true }

  if (search) {
    where.OR = [
      { title: { contains: search } },
      { description: { contains: search } },
    ]
  }

  if (tag) {
    where.tags = { some: { tag: { name: tag } } }
  }

  if (project) {
    where.project = { name: project }
  }

  const reports = await prisma.report.findMany({
    where,
    include: {
      project: true,
      tags: { include: { tag: true } },
      versions: { orderBy: { version: 'desc' }, take: 1 },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ reports })
}
```

**Step 2: 测试 API**

Run: `curl http://localhost:3000/api/reports`

Expected: `{"reports":[]}`

**Step 3: Commit**

Run: `git add . && git commit -m "feat: add GET /api/reports endpoint"`

---

### Task 8: 实现创建报告 API

**Files:**
- Modify: `app/api/reports/route.ts`

**Step 1: 添加 POST 处理**

更新 `app/api/reports/route.ts`:

```typescript
import { generateSlug, ensureUniqueSlug } from '@/lib/slug'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { title, content, contentType, description, projectName, tags } = body

  // 生成唯一 slug
  const baseSlug = generateSlug(title)
  const slug = await ensureUniqueSlug(baseSlug)

  // 处理项目
  let project = null
  if (projectName) {
    project = await prisma.project.upsert({
      where: { name: projectName },
      update: {},
      create: { name: projectName },
    })
  }

  // 创建报告
  const report = await prisma.report.create({
    data: {
      slug,
      title,
      description,
      projectId: project?.id,
      versions: {
        create: {
          content,
          contentType,
          version: 1,
        },
      },
      tags: tags ? {
        create: await Promise.all(
          tags.map(async (tagName: string) => {
            const tag = await prisma.tag.upsert({
              where: { name: tagName },
              update: {},
              create: { name: tagName },
            })
            return { tag: { connect: { id: tag.id } } }
          })
        ),
      } : undefined,
    },
    include: {
      project: true,
      tags: { include: { tag: true } },
      versions: true,
    },
  })

  return NextResponse.json({ report }, { status: 201 })
}
```

**Step 2: 测试创建 API**

Run:
```bash
curl -X POST http://localhost:3000/api/reports \
  -H "Content-Type: application/json" \
  -d '{"title":"测试报告","content":"# Hello\n\n这是测试内容","contentType":"markdown"}'
```

Expected: 返回创建的报告

**Step 3: Commit**

Run: `git add . && git commit -m "feat: add POST /api/reports endpoint"`

---

### Task 9: 实现单个报告 API

**Files:**
- Create: `app/api/reports/[slug]/route.ts`

**Step 1: 创建路由处理器**

创建 `app/api/reports/[slug]/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const report = await prisma.report.findUnique({
    where: { slug: params.slug },
    include: {
      project: true,
      tags: { include: { tag: true } },
      versions: { orderBy: { version: 'desc' } },
    },
  })

  if (!report) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json({ report })
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const body = await request.json()
  const { content, contentType, commitMsg } = body

  const report = await prisma.report.findUnique({
    where: { slug: params.slug },
    include: { versions: { orderBy: { version: 'desc' } } },
  })

  if (!report) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const nextVersion = (report.versions[0]?.version || 0) + 1

  await prisma.version.create({
    data: {
      reportId: report.id,
      version: nextVersion,
      content,
      contentType,
      commitMsg,
    },
  })

  await prisma.report.update({
    where: { id: report.id },
    data: { updatedAt: new Date() },
  })

  return NextResponse.json({ success: true })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { adminPassword } = await request.json()

  // 验证管理员密码
  if (adminPassword !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await prisma.report.delete({ where: { slug: params.slug } })

  return NextResponse.json({ success: true })
}
```

**Step 2: 测试 API**

Run: `curl http://localhost:3000/api/reports/测试报告`

Expected: 返回报告详情

**Step 3: Commit**

Run: `git add . && git commit -m "feat: add /api/reports/[slug] endpoints"`

---

### Task 10: 实现管理员认证 API

**Files:**
- Create: `app/api/admin/auth/route.ts`
- Create: `lib/admin.ts`

**Step 1: 创建认证工具**

创建 `lib/admin.ts`:

```typescript
import { cookies } from 'next/headers'
import { adminConfig } from './admin.config'

const ADMIN_SESSION_KEY = 'admin_session'

export async function setAdminSession() {
  const cookieStore = await cookies()
  cookieStore.set(ADMIN_SESSION_KEY, 'true', {
    maxAge: adminConfig.sessionMaxAge,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  })
}

export async function isAdmin(): Promise<boolean> {
  const cookieStore = await cookies()
  return cookieStore.get(ADMIN_SESSION_KEY)?.value === 'true'
}

export async function clearAdminSession() {
  const cookieStore = await cookies()
  cookieStore.delete(ADMIN_SESSION_KEY)
}
```

**Step 2: 创建认证 API**

创建 `app/api/admin/auth/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { adminConfig } from '@/lib/admin.config'
import { setAdminSession, isAdmin } from '@/lib/admin'

export async function POST(request: NextRequest) {
  const { password } = await request.json()

  if (password === adminConfig.password) {
    await setAdminSession()
    return NextResponse.json({ success: true })
  }

  return NextResponse.json(
    { error: '密码错误' },
    { status: 401 }
  )
}

export async function GET() {
  const authenticated = await isAdmin()
  return NextResponse.json({ authenticated })
}
```

**Step 3: 测试认证**

Run:
```bash
curl -X POST http://localhost:3000/api/admin/auth \
  -H "Content-Type: application/json" \
  -d '{"password":"admin123"}' \
  -c cookies.txt
```

**Step 4: Commit**

Run: `git add . && git commit -m "feat: add admin authentication API"`

---

## 前端页面

### Task 11: 实现报告列表页（含上传入口）

**Files:**
- Create: `app/(public)/page.tsx`
- Create: `components/ReportList.tsx`

**Step 1: 创建报告列表组件

创建 `components/ReportList.tsx`:

```typescript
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
          <Link key={report.id} href={`/report/${report.slug}`}>
            <div className="p-4 border rounded hover:bg-muted cursor-pointer">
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
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
```

**Step 2: 创建列表页**

创建 `app/(public)/page.tsx`:

```typescript
import { ReportList } from '@/components/ReportList'

export default function HomePage() {
  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">调研报告</h2>
      <ReportList />
    </div>
  )
}
```

**Step 3: Commit**

Run: `git add . && git commit -m "feat: add report list page"`

---

### Task 12: 实现报告详情页

**Files:**
- Create: `app/(public)/report/[slug]/page.tsx`
- Create: `components/ReportViewer.tsx`

**Step 1: 创建报告查看组件**

创建 `components/ReportViewer.tsx`:

```typescript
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
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold">{report.title}</h1>
          {report.description && (
            <p className="text-muted-foreground mt-2">{report.description}</p>
          )}
        </div>
        <select
          value={currentVersion || ''}
          onChange={(e) => setCurrentVersion(Number(e.target.value))}
          className="px-3 py-2 border rounded"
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
```

**Step 2: 创建详情页**

创建 `app/(public)/report/[slug]/page.tsx`:

```typescript
import { ReportViewer } from '@/components/ReportViewer'

export default function ReportPage({ params }: { params: { slug: string } }) {
  return <ReportViewer slug={params.slug} />
}
```

**Step 3: Commit**

Run: `git add . && git commit -m "feat: add report detail page with version selector"`

---

### Task 13: 实现管理员登录页面

**Files:**
- Create: `app/admin/login/page.tsx`
- Create: `app/admin/layout.tsx`

**Step 1: 创建管理后台布局**

创建 `app/admin/layout.tsx`:

```typescript
import { redirect } from 'next/navigation'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // 这里需要用 middleware 或在客户端检查
  return <div>{children}</div>
}
```

**Step 2: 创建登录页面**

创建 `app/admin/login/page.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })

    if (res.ok) {
      router.push('/admin')
    } else {
      setError('密码错误')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={handleSubmit} className="w-full max-w-md p-6 border rounded-lg">
        <h1 className="text-2xl font-bold mb-4">管理员登录</h1>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="输入密码"
          className="w-full px-4 py-2 border rounded mb-4"
        />
        <button type="submit" className="w-full py-2 bg-primary text-primary-foreground rounded">
          登录
        </button>
      </form>
    </div>
  )
}
```

**Step 3: Commit**

Run: `git add . && git commit -m "feat: add admin login page"`

---

### Task 14: 实现上传页面（公开，无需登录）

**Files:**
- Create: `app/(public)/upload/page.tsx`
- Create: `components/UploadForm.tsx`

**Step 1: 创建上传表单组件**

创建 `components/UploadForm.tsx`:

```typescript
'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

export function UploadForm() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [project, setProject] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const handleFile = async (file: File) => {
    const text = await file.text()
    const ext = file.name.split('.').pop()
    setTitle(file.name.replace(/\.(md|html)$/i, ''))
    setContent(text)

    // 尝试提取第一个 # 标题
    const match = text.match(/^#\s+(.+)$/m)
    if (match) setTitle(match[1])
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleSubmit = async () => {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        content,
        contentType: content.includes('<!DOCTYPE') || content.includes('<html') ? 'html' : 'markdown',
        description,
        projectName: project || undefined,
        tags: tags ? tags.split(',').map(t => t.trim()) : [],
      }),
    })

    if (res.ok) {
      const { report } = await res.json()
      router.push(`/report/${report.slug}`)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-8 text-center mb-6 cursor-pointer transition-colors ${
          isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
        }`}
      >
        <p className="text-lg mb-2">拖拽文件到这里或点击选择</p>
        <p className="text-sm text-muted-foreground">支持 .md 和 .html 文件</p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.html"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">标题</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            placeholder="报告标题"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">内容</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={15}
            className="w-full px-3 py-2 border rounded font-mono text-sm"
            placeholder="粘贴 Markdown 或 HTML 内容..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">描述（可选）</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            placeholder="简短描述"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">项目（可选）</label>
          <input
            value={project}
            onChange={(e) => setProject(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            placeholder="项目名称"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">标签（可选，逗号分隔）</label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            placeholder="AI, 调研, 2024"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={!title || !content}
          className="w-full py-2 bg-primary text-primary-foreground rounded disabled:opacity-50"
        >
          创建报告
        </button>
      </div>
    </div>
  )
}
```

**Step 2: 创建上传页面**

创建 `app/(public)/upload/page.tsx`:

```typescript
import { UploadForm } from '@/components/UploadForm'

export default function UploadPage() {
  return (
    <div className="py-8">
      <h1 className="text-3xl font-bold mb-6">上传报告</h1>
      <UploadForm />
    </div>
  )
}
```

**Step 3: Commit**

Run: `git add . && git commit -m "feat: add upload page with drag-and-drop"`

---

### Task 15: 实现管理后台首页（仅删除功能）

**Files:**
- Create: `app/admin/page.tsx`
- Create: `components/AdminReportList.tsx`

**Step 1: 创建管理报告列表组件（仅删除）

创建 `components/AdminReportList.tsx`:

```typescript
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
      alert('密码错误或删除失败')
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold">报告管理</h2>
        <p className="text-muted-foreground">删除报告需要管理员密码</p>
      </div>

      <div className="space-y-2">
        {reports.map(report => (
          <div key={report.id} className="flex items-center justify-between p-4 border rounded">
            <div>
              <h3 className="font-semibold">{report.title}</h3>
              <p className="text-sm text-muted-foreground">
                /report/{report.slug} · {report.versions.length} 个版本
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/report/${report.slug}`}
                className="px-3 py-1 border rounded text-sm"
                target="_blank"
              >
                查看
              </Link>
              <button
                onClick={() => handleDelete(report.slug)}
                className="px-3 py-1 bg-red-500 text-white rounded text-sm"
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
```

**Step 2: 创建管理首页**

创建 `app/admin/page.tsx`:

```typescript
import { AdminReportList } from '@/components/AdminReportList'

export default function AdminPage() {
  return (
    <div className="py-8">
      <h1 className="text-3xl font-bold mb-6">管理后台</h1>
      <AdminReportList />
    </div>
  )
}
```

**Step 3: Commit**

Run: `git add . && git commit -m "feat: add admin dashboard with report management"`

---

## 收尾工作

### Task 16: 添加中间件保护管理路由

**Files:**
- Create: `middleware.ts`

**Step 1: 创建中间件**

创建 `middleware.ts`:

```typescript
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const isAdmin = request.cookies.get('admin_session')?.value === 'true'

  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!isAdmin && request.nextUrl.pathname !== '/admin/login') {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: '/admin/:path*',
}
```

**Step 2: Commit**

Run: `git add . && git commit -m "feat: add middleware to protect admin routes"`

---

### Task 17: 更新文档

**Files:**
- Create: `README.md`

**Step 1: 创建 README**

创建 `README.md`:

```markdown
# AI 调研报告渲染服务

支持上传/更新 Markdown 或 HTML 的内容渲染服务，用于展示 AI 调研报告。

## 功能特性

- **免登录访问** - 默认公开，任何人都可以查看和上传
- **简单上传** - 拖拽或粘贴 Markdown/HTML 内容
- **完整渲染** - 代码高亮、LaTeX 公式、表格、任务列表
- **版本管理** - 每次更新保留历史版本
- **标签和项目** - 方便组织和筛选
- **管理员删除** - 需要密码才能删除报告

## 快速开始

### 安装依赖

\`\`\`bash
npm install
\`\`\`

### 配置环境变量

复制 \`.env.example\` 到 \`.env.local\` 并配置：

\`\`\`env
DATABASE_URL="file:./dev.db"
ADMIN_PASSWORD="your_password"
\`\`\`

### 初始化数据库

\`\`\`bash
npx prisma migrate dev
\`\`\`

### 启动开发服务器

\`\`\`bash
npm run dev
\`\`\`

访问 http://localhost:3000

## 部署

### 构建

\`\`\`bash
npm run build
\`\`\`

### 生产环境运行

\`\`\`bash
npm start
\`\`\`

或使用 PM2：

\`\`\`bash
pm2 start npm --name "report-service" -- start
\`\`\`

### 切换到 MySQL

修改 \`.env.local\`：

\`\`\`env
DATABASE_URL="mysql://user:password@localhost:3306/reportdb"
\`\`\`

然后运行迁移：

\`\`\`bash
npx prisma migrate deploy
\`\`\`
```

**Step 2: Commit**

Run: `git add . && git commit -m "docs: add README"`

---

### Task 18: 运行测试并最终检查

**Files:**
- Run: 所有测试

**Step 1: 运行所有测试**

Run: `npm test`

Expected: 所有测试通过

**Step 2: 启动开发服务器手动测试**

Run: `npm run dev`

测试清单：
- [ ] 访问首页，查看报告列表 + 上传按钮
- [ ] 点击"上传报告"按钮，直接进入上传页（无需登录）
- [ ] 上传一个 .md 文件，成功创建报告
- [ ] 查看报告详情，验证 Markdown 渲染
- [ ] 更新报告内容，检查版本切换
- [ ] 测试标签筛选和搜索
- [ ] 访问 /admin，输入错误密码删除报告（失败）
- [ ] 输入正确密码删除报告（成功）

**Step 3: 最终提交**

Run: `git add . && git commit -m "chore: final cleanup and testing complete"`

---

## 完成

实施计划已完成！所有核心功能已实现：
- 报告上传和展示
- Markdown/HTML 完整渲染
- 版本管理
- 标签和项目分组
- 管理后台
