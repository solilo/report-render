import { describe, it, expect } from 'vitest'
import { generateSlug } from '@/lib/slug'

describe('generateSlug', () => {
  it('should convert filename to slug', () => {
    expect(generateSlug('AI调研报告_2024.md')).toBe('ai-tiao-yan-bao-gao-2024')
  })

  it('should handle html files', () => {
    expect(generateSlug('research-report.html')).toBe('research-report')
  })

  it('should handle special characters', () => {
    expect(generateSlug('测试@#$%.md')).toBe('ce-shi')
  })
})
