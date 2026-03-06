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

```bash
npm install
```

### 配置环境变量

复制 `.env.example` 到 `.env` 并配置：

```env
DATABASE_URL="file:./dev.db"
ADMIN_PASSWORD="your_password"
```

### 初始化数据库

```bash
npx prisma migrate dev
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 部署

### 构建

```bash
npm run build
```

### 生产环境运行

```bash
npm start
```

或使用 PM2：

```bash
pm2 start npm --name "report-service" -- start
```

### 切换到 MySQL

修改 `.env`：

```env
DATABASE_URL="mysql://user:password@localhost:3306/reportdb"
```

然后运行迁移：

```bash
npx prisma migrate deploy
```
