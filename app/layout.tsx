import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI 调研报告渲染服务',
  description: 'AI 调研报告渲染服务',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
