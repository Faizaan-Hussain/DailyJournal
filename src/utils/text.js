export function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function wordCount(text = '') {
  const words = String(text).trim().split(/\s+/).filter(Boolean)
  return words.length
}

export function readingTime(text = '') {
  return Math.max(1, Math.ceil(wordCount(text) / 220))
}

export function stripHtml(html = '') {
  const div = document.createElement('div')
  div.innerHTML = html
  return div.textContent || div.innerText || ''
}

export function excerpt(text = '', length = 150) {
  const clean = stripHtml(text).replace(/\s+/g, ' ').trim()
  return clean.length > length ? `${clean.slice(0, length)}…` : clean
}

export function escapeHtml(text = '') {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}
