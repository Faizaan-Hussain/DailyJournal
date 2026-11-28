import { formatDate } from './date'
import { stripHtml } from './text'

export function downloadFile(name, content, type = 'text/plain') {
  const blob = new Blob([content], { type: `${type};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function entryToText(entry, photos = []) {
  const lines = [
    entry.title || 'Untitled entry',
    formatDate(entry.date),
    `Mood: ${entry.mood || '—'}   Weather: ${entry.weather || '—'}   Location: ${entry.location || '—'}`,
    `Tags: ${(entry.tags || []).join(', ') || '—'}`,
    '',
    stripHtml(entry.content),
  ]
  const attached = (entry.photoIds || []).map((id) => photos.find((p) => p.id === id)?.caption).filter(Boolean)
  if (attached.length) lines.push('', 'Photographs:', ...attached.map((c) => `- ${c}`))
  return lines.join('\n')
}

export function entryToMarkdown(entry, photos = []) {
  const lines = [
    `# ${entry.title || 'Untitled entry'}`,
    '',
    `*${formatDate(entry.date)} · ${entry.mood || 'reflective'}*`,
    '',
    stripHtml(entry.content),
  ]
  const attached = (entry.photoIds || []).map((id) => photos.find((p) => p.id === id)).filter(Boolean)
  if (attached.length) {
    lines.push('', '## Photographs', '')
    attached.forEach((p) => lines.push(`- ${p.caption || 'Untitled'} (${formatDate(p.date)})`))
  }
  if (entry.tags?.length) lines.push('', entry.tags.map((t) => `#${t}`).join(' '))
  return lines.join('\n')
}

export function exportEntry(entry, photos, format) {
  const safe = (entry.title || 'entry').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  downloadFile(`${entry.date}-${safe}.${format}`, format === 'md' ? entryToMarkdown(entry, photos) : entryToText(entry, photos), format === 'md' ? 'text/markdown' : 'text/plain')
}
