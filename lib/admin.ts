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
