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
