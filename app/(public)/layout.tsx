'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    fetch('/api/admin/auth')
      .then(r => r.json())
      .then(data => setIsLoggedIn(data.authenticated))
  }, [])

  const handleLogin = async () => {
    const password = prompt('请输入管理员密码：')
    if (!password) return

    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })

    if (res.ok) {
      setIsLoggedIn(true)
      window.location.reload()
    } else {
      alert('密码错误')
    }
  }

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    setIsLoggedIn(false)
    window.location.reload()
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/">
            <h1 className="text-2xl font-bold">AI 调研报告</h1>
          </Link>
          <div className="flex gap-4 items-center">
            <Link href="/upload" className="px-4 py-2 bg-primary text-primary-foreground rounded">
              上传报告
            </Link>
            {isLoggedIn ? (
              <button onClick={handleLogout} className="text-sm text-muted-foreground">
                退出登录
              </button>
            ) : (
              <button onClick={handleLogin} className="text-sm text-muted-foreground">
                管理员登录
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  )
}
