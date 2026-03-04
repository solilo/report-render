export const adminConfig = {
  password: process.env.ADMIN_PASSWORD || '',
  passwordHint: process.env.ADMIN_PASSWORD_HINT,
  sessionMaxAge: 60 * 60 * 24 * 7, // 7 days
}
