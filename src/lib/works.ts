export const WORK_CATEGORIES = ['完成品', '制作过程', '细节特写', '场景', '板件图'] as const

export type WorkCategory = (typeof WORK_CATEGORIES)[number]

export function parseJsonArray(value?: string | null): string[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function normalizeTags(input: string | string[] | null | undefined): string[] {
  if (!input) return []
  if (Array.isArray(input)) {
    return input.map((item) => item.trim()).filter(Boolean)
  }

  try {
    const parsed = JSON.parse(input)
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean)
    }
  } catch {
    // Fall back to comma-separated parsing for legacy values.
  }

  const values = input.split(/[，,]/)
  return values.map((item) => item.trim()).filter(Boolean)
}

export function stringifyStringArray(values: string[]): string {
  return JSON.stringify(values)
}
