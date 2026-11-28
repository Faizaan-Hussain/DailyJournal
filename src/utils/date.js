export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function dateKey(date = new Date()) {
  if (typeof date === 'string') return date.slice(0, 10)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseDate(key) {
  const [y, m, d] = (key || '').split('-').map(Number)
  return new Date(y || 1970, (m || 1) - 1, d || 1)
}

export function formatDate(key, opts = { month: 'long', day: 'numeric', year: 'numeric' }) {
  if (!key) return ''
  return parseDate(key).toLocaleDateString('en-US', opts)
}

export function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export function calendarDays(year, month) {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7 // Monday first
  const start = new Date(year, month, 1 - offset)
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    return { key: dateKey(d), day: d.getDate(), inMonth: d.getMonth() === month, weekday: i % 7 }
  })
}

export function daysBetween(a, b) {
  const x = parseDate(a); const y = parseDate(b)
  return Math.round((y - x) / 86400000)
}
