import { dateKey, parseDate } from './date'
import { wordCount } from './text'
import { MOODS } from './constants'

export function streaks(entries = []) {
  const days = [...new Set(entries.map((e) => e.date).filter(Boolean))].sort()
  if (!days.length) return { current: 0, longest: 0, days }

  let longest = 1; let run = 1
  for (let i = 1; i < days.length; i++) {
    const diff = (parseDate(days[i]) - parseDate(days[i - 1])) / 86400000
    run = diff === 1 ? run + 1 : 1
    longest = Math.max(longest, run)
  }

  const set = new Set(days)
  const cursor = parseDate(dateKey())
  if (!set.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1) // streak may still be alive yesterday
  let current = 0
  while (set.has(dateKey(cursor))) { current++; cursor.setDate(cursor.getDate() - 1) }
  return { current, longest, days }
}

export function monthlyActivity(entries = [], months = 12) {
  const now = new Date()
  const buckets = Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1)
    return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleDateString('en-US', { month: 'short' }), year: d.getFullYear(), count: 0, words: 0 }
  })
  for (const e of entries) {
    const b = buckets.find((x) => x.key === (e.date || '').slice(0, 7))
    if (b) { b.count++; b.words += wordCount(e.content) }
  }
  return buckets
}

export function moodDistribution(entries = []) {
  return MOODS.map((m) => ({ ...m, count: entries.filter((e) => e.mood === m.id).length })).filter((m) => m.count > 0).sort((a, b) => b.count - a.count)
}

export function topTags(entries = [], limit = 8) {
  const counts = new Map()
  for (const e of entries) for (const tag of e.tags || []) {
    const t = String(tag).toLowerCase().trim()
    if (t && t !== 'demo') counts.set(t, (counts.get(t) || 0) + 1)
  }
  return [...counts.entries()].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count).slice(0, limit)
}
