import { pinyin } from 'pinyin-pro'

/**
 * Convert Chinese characters to pinyin, keep English letters and numbers as-is
 */
export function generateSlug(filename: string): string {
  // Remove extension
  const name = filename.replace(/\.(md|html)$/i, '')

  // Convert to slug by:
  // 1. Converting Chinese characters to pinyin
  // 2. Keeping English letters and numbers as-is
  // 3. Adding hyphens between different segments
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

export async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  const { prisma } = await import('@/lib/db')

  let slug = baseSlug
  let counter = 1

  while (await prisma.report.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${counter}`
    counter++
  }

  return slug
}
