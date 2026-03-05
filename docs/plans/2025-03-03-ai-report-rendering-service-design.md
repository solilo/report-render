# AI 调研报告渲染服务 - 设计文档

**日期**: 2025-03-03
**方案**: Next.js App Router

## 概述

构建一个支持上传/更新 Markdown 或 HTML 的内容渲染服务，用于展示 AI 调研报告的总结呈现。

**访问权限：**
- **默认/公开** - 直接访问首页查看报告列表，无需登录
- **上传** - 任何人都可以上传报告，无需登录
- **删除** - 需要管理员密码认证

## 整体架构

```
┌─────────────────────────────────────────────────────────┐
│                      前端 (Next.js)                       │
├─────────────────────────────────────────────────────────┤
│  公开页面:                                                │
│  - /          - 报告列表 + 上传入口（无需登录）            │
│  - /upload     - 上传报告（无需登录）                      │
│  - /report/[slug] - 报告详情展示                          │
│  - /report/[slug]/versions/[v] - 历史版本查看             │
│  - /login      - 管理员登录（模态或独立页）                │
│                                                          │
│  说明: 登录状态仅控制"删除"按钮的显示/隐藏
└─────────────────────────────────────────────────────────┘
                          ↕ API
┌─────────────────────────────────────────────────────────┐
│                    API Routes (Next.js)                  │
├─────────────────────────────────────────────────────────┤
│  POST   /api/reports          - 创建报告（公开）          │
│  PUT    /api/reports/[slug]   - 更新报告（公开）          │
│  GET    /api/reports          - 获取报告列表             │
│  GET    /api/reports/[slug]   - 获取报告详情             │
│  GET    /api/reports/[slug]/versions - 获取版本列表      │
│  DELETE /api/reports/[slug]   - 删除报告（需admin密码）   │
│  POST   /api/admin/auth       - 验证admin密码            │
└─────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────┐
│                    数据库层                               │
├─────────────────────────────────────────────────────────┤
│  Prisma ORM (抽象层)                                     │
│         ┌─────────────┬─────────────┐                   │
│         │   SQLite    │   MySQL     │                   │
│         │ (开发/单机)  │  (生产环境)  │                   │
│         └─────────────┴─────────────┘                   │
└─────────────────────────────────────────────────────────┘
```

## 技术栈

- **前端**: Next.js 14+ App Router + React + Tailwind CSS + shadcn/ui
- **后端**: Next.js API Routes
- **数据库**: better-sqlite3（开发）/ mysql2（生产）
- **ORM**: Prisma
- **Markdown 渲染**: react-markdown + remark/rehype 插件
- **数学公式**: KaTeX
- **图表**: Mermaid
- **代码高亮**: Shiki/Prism
- **测试**: Vitest + Playwright

## 数据模型

```prisma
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
  tags        Tag[]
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
  contentType String   // "markdown" or "html"
  commitMsg   String?
  createdAt   DateTime @default(now())
  @@unique([reportId, version])
  @@index([reportId])
  @@map("versions")
}

model Tag {
  id        String   @id @default(cuid())
  name      String   @unique
  reports   Report[]
  color     String?
  @@map("tags")
}
```

## 路径生成规则

基于上传文件名生成语义化 URL：

```
AI调研报告_2024.md    → /report/ai-diao-yan-bao-gao-2024
research-report.html  → /report/research-report
测试报告.md           → /report/ce-shi-bao-gao
```

- 提取文件名（去掉扩展名）
- 转换为 URL 友好格式（小写、连字符）
- 重复时自动添加序号后缀（-2, -3...）

## 组件结构

```
app/
├── (public)/
│   ├── page.tsx              # 报告列表页（含上传入口）
│   ├── upload/page.tsx       # 上传报告（公开）
│   ├── login/page.tsx        # 管理员登录页
│   ├── report/[slug]/
│   │   ├── page.tsx          # 报告详情
│   │   └── versions/[version]/
│   │       └── page.tsx      # 历史版本
│   └── layout.tsx            # 全局布局（含登录状态检查）
└── api/
    ├── reports/route.ts      # GET, POST (公开)
    ├── reports/[slug]/route.ts  # GET, PUT, DELETE (DELETE需密码)
    └── admin/auth/route.ts   # POST 登录验证

components/
├── ReportCard.tsx            # 报告卡片（根据登录状态显示删除按钮）
├── LoginModal.tsx            # 登录弹窗（可选）
└── ...

components/
├── ReportList.tsx            # 报告列表
├── ReportCard.tsx            # 报告卡片
├── ReportViewer.tsx          # 内容渲染器
├── MarkdownRenderer.tsx      # Markdown 渲染
├── VersionSelector.tsx       # 版本切换
├── VersionDiff.tsx           # 版本对比
├── TagFilter.tsx             # 标签筛选
├── ProjectNav.tsx            # 项目导航
├── UploadForm.tsx            # 上传表单
└── AdminLayout.tsx           # 管理布局
```

## 核心流程

### 上传报告（公开，无需登录）
1. 点击首页"上传"按钮 → 跳转 /upload
2. 拖拽文件或粘贴内容
3. 填写标题、描述、标签等
4. 提交 → POST /api/reports
5. 创建 Report + Version v1
6. 跳转到报告详情页

### 更新报告（公开，无需登录）
1. 访问报告详情页
2. 点击"更新"按钮
3. 重新上传或修改内容
4. 提交 → PUT /api/reports/[slug]
5. 创建新 Version (v+1)

### 删除报告（需管理员登录）
1. 报告卡片/详情页显示"删除"按钮（仅登录后可见）
2. 点击删除 → 提示输入管理员密码
3. 发送 DELETE /api/reports/[slug] + adminPassword
4. 验证密码 → 删除或返回错误

### 管理员登录
1. 点击页面上的"登录"按钮（header 中）
2. 输入密码 → POST /api/admin/auth
3. 验证成功 → 设置 session cookie
4. 页面刷新，显示删除按钮

## 配置管理

```env
# .env.local
DATABASE_URL="file:./dev.db"           # 或 MySQL 连接
ADMIN_PASSWORD=your_secure_password
ADMIN_PASSWORD_HINT=dev_hint           # 可选，开发环境
```

## 错误处理

| 字段 | 验证规则 |
|------|----------|
| 文件 | .md, .html, 最大 10MB |
| slug | 小写/数字/连字符, 3-100 字符 |
| title | 1-200 字符 |
| content | 最大 5MB |
| 标签 | 1-30 字符, 最多 20 个 |

## 测试策略

- **单元测试**: slug 生成、内容检测、版本逻辑
- **集成测试**: API 路由、数据库操作
- **E2E 测试**: 上传、更新、版本切换、筛选、删除

## 部署

传统 Node.js 部署：
```bash
npm run build
npm start
# 或使用 PM2
pm2 start npm --name "report-service" -- start
```

环境变量配置切换 SQLite/MySQL。
