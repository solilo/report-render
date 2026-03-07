import { pinyin } from 'pinyin-pro'

export function generateSlug(filename: string): string {
  // 去除扩展名
  const name = filename.replace(/\.(md|html)$/i, '')

  // 转换为拼音并处理
  const parts: string[] = []
  let currentWord = ''

  for (let i = 0; i < name.length; i++) {
    const char = name[i]
    const code = char.charCodeAt(0)

    // Chinese character range
    if (code >= 0x4e00 && code <= 0x9fa5) {
      // Flush current word first
      if (currentWord) {
        parts.push(currentWord)
        currentWord = ''
      }
      const py = pinyin(char, { toneType: 'none', v: true })
      parts.push(py)
    }
    // English letters
    else if ((code >= 97 && code <= 122) || (code >= 65 && code <= 90)) {
      currentWord += char.toLowerCase()
    }
    // Numbers
    else if (code >= 48 && code <= 57) {
      currentWord += char
    }
    // Hyphens and separators - flush current word
    else if (char === '-' || char === '_' || char === ' ') {
      if (currentWord) {
        parts.push(currentWord)
        currentWord = ''
      }
    }
    // Other characters - flush current word
    else {
      if (currentWord) {
        parts.push(currentWord)
        currentWord = ''
      }
    }
  }

  // Don't forget the last word
  if (currentWord) {
    parts.push(currentWord)
  }

  // Join with hyphens and clean up
  const result = parts.join('-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  return result || 'untitled'
}

export async function ensureUniqueSlug(title: string): Promise<string> {
  const { prisma } = await import('./db')

  // Generate base slug from title
  const baseSlug = generateSlug(title)

  // Get current date in YYYY/MM/DD format
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  // Build slug with date prefix: YYYY/MM/DD/title-slug
  let slug = `${year}/${month}/${day}/${baseSlug}`
  let counter = 1

  // Check if slug exists and append counter if needed
  while (await prisma.report.findUnique({ where: { slug } })) {
    slug = `${year}/${month}/${day}/${baseSlug}-${counter}`
    counter++
  }

  return slug
}
