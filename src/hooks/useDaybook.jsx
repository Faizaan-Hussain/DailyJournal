import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as db from '../storage/db'
import { uid, wordCount } from '../utils/text'
import { dateKey } from '../utils/date'

const DaybookContext = createContext(null)
const PREFS_KEY = 'daybook:prefs'
const SEED_KEY = 'daybook:seeded'

const defaultPrefs = { name: '', theme: 'light', profilePhoto: '' }

function demoEntries() {
  const today = new Date()
  const day = (offset) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset)
    return dateKey(d)
  }
  return [
    {
      id: uid(), title: 'A quiet Sunday morning', date: day(1),
      content: 'I made coffee before anyone else was awake and sat by the window while the street slowly came to life. There is something about the hour before the world begins that feels like a gift. I wrote down three small things I am grateful for and let the rest of the list wait until tomorrow.\n\nMaybe the point of keeping a journal is not to remember everything, but to notice what deserves to be remembered.',
      mood: 'calm', weather: 'Cool', location: 'Home', tags: ['demo', 'gratitude'], photoIds: [], demo: true,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    },
    {
      id: uid(), title: 'Notes from a long walk', date: day(4),
      content: 'The air had turned crisp and the parks were full of colour. I walked without headphones for once and let myself be bored, which turned out to be the most interesting thing I did all week. I thought about the year so far — what has changed, what has stayed stubbornly the same.\n\nA small decision: I want to make more room for slow afternoons.',
      mood: 'reflective', weather: 'Sunny', location: 'Riverside park', tags: ['demo', 'walks'], photoIds: [], demo: true,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    },
    {
      id: uid(), title: 'A good kind of tired', date: day(9),
      content: 'We spent the evening catching up over dinner, laughing about stories that get better every time they are told. I came home tired in the way that makes you feel full rather than empty. Days like this are easy to take for granted until you read about them a year later.\n\nRemember: the ordinary hours are the ones worth keeping.',
      mood: 'joyful', weather: 'Warm', location: 'Dinner with friends', tags: ['demo', 'friends'], photoIds: [], demo: true,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    },
  ]
}

export function DaybookProvider({ children }) {
  const [entries, setEntries] = useState([])
  const [photos, setPhotos] = useState([])
  const [albums, setAlbums] = useState([])
  const [prefs, setPrefsState] = useState(defaultPrefs)
  const [ready, setReady] = useState(false)
  const [toast, setToast] = useState('')

  const notify = useCallback((message) => {
    setToast(message)
    window.clearTimeout(notify._t)
    notify._t = window.setTimeout(() => setToast(''), 3600)
  }, [])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null')
      if (saved) setPrefsState({ ...defaultPrefs, ...saved })
    } catch { /* ignore malformed preferences */ }
    let cancelled = false
    ;(async () => {
      try {
        const [e, p, a] = await Promise.all([db.getAll('entries'), db.getAll('photos'), db.getAll('albums')])
        if (cancelled) return
        setEntries(e); setPhotos(p); setAlbums(a)
        if (!localStorage.getItem(SEED_KEY) && e.length === 0) {
          const samples = demoEntries()
          for (const item of samples) await db.put('entries', item)
          if (!cancelled) setEntries(samples)
          localStorage.setItem(SEED_KEY, 'yes')
        }
      } catch (err) {
        notify(`Could not load saved data: ${err.message}`)
      } finally { if (!cancelled) setReady(true) }
    })()
    return () => { cancelled = true }
  }, [notify])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', prefs.theme === 'dark')
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  }, [prefs])

  const setPrefs = useCallback((patch) => setPrefsState((p) => ({ ...p, ...patch })), [])

  const saveEntry = useCallback(async (entry) => {
    const now = new Date().toISOString()
    const record = { ...entry, id: entry.id || uid(), createdAt: entry.createdAt || now, updatedAt: now }
    await db.put('entries', record)
    setEntries((list) => [...list.filter((x) => x.id !== record.id), record].sort((a, b) => b.date.localeCompare(a.date)))
    return record
  }, [])

  const deleteEntry = useCallback(async (id) => {
    await db.remove('entries', id)
    setEntries((list) => list.filter((x) => x.id !== id))
  }, [])

  const savePhoto = useCallback(async (photo) => {
    const record = { ...photo, id: photo.id || uid(), createdAt: photo.createdAt || new Date().toISOString() }
    await db.put('photos', record)
    setPhotos((list) => [...list.filter((x) => x.id !== record.id), record])
    return record
  }, [])

  const deletePhoto = useCallback(async (id) => {
    await db.remove('photos', id)
    setPhotos((list) => list.filter((x) => x.id !== id))
    setEntries((list) => list.map((e) => e.photoIds?.includes(id) ? { ...e, photoIds: e.photoIds.filter((p) => p !== id) } : e))
    // Keep stored entries in sync with removed photo references.
    const affected = entries.filter((e) => e.photoIds?.includes(id))
    for (const e of affected) await db.put('entries', { ...e, photoIds: e.photoIds.filter((p) => p !== id) })
  }, [entries])

  const saveAlbum = useCallback(async (album) => {
    const record = { ...album, id: album.id || uid(), createdAt: album.createdAt || new Date().toISOString() }
    await db.put('albums', record)
    setAlbums((list) => [...list.filter((x) => x.id !== record.id), record])
    return record
  }, [])

  const deleteAlbum = useCallback(async (id) => {
    await db.remove('albums', id)
    setAlbums((list) => list.filter((x) => x.id !== id))
    const affected = photos.filter((p) => p.albumId === id)
    for (const p of affected) await db.put('photos', { ...p, albumId: '' })
    setPhotos((list) => list.map((p) => p.albumId === id ? { ...p, albumId: '' } : p))
  }, [photos])

  const removeDemo = useCallback(async () => {
    const samples = entries.filter((e) => e.demo || e.tags?.includes('demo'))
    for (const e of samples) await db.remove('entries', e.id)
    setEntries((list) => list.filter((e) => !samples.some((s) => s.id === e.id)))
    localStorage.setItem(SEED_KEY, 'yes')
    notify(`${samples.length} demo entr${samples.length === 1 ? 'y' : 'ies'} removed`)
  }, [entries, notify])

  const importData = useCallback(async (data) => {
    if (!data || !Array.isArray(data.entries) || !Array.isArray(data.photos) || !Array.isArray(data.albums)) {
      throw new Error('This file is not a DAYBOOK export')
    }
    await db.replaceAll(data)
    setEntries(data.entries); setPhotos(data.photos); setAlbums(data.albums)
    if (data.prefs) setPrefsState((p) => ({ ...p, ...data.prefs }))
    localStorage.setItem(SEED_KEY, 'yes')
    notify('Your DAYBOOK data has been imported')
  }, [notify])

  const clearAll = useCallback(async () => {
    await db.replaceAll({ entries: [], photos: [], albums: [] })
    setEntries([]); setPhotos([]); setAlbums([])
    localStorage.setItem(SEED_KEY, 'yes')
    notify('All journal data has been cleared')
  }, [notify])

  const value = useMemo(() => ({
    entries, photos, albums, prefs, ready, toast, notify, setPrefs,
    saveEntry, deleteEntry, savePhoto, deletePhoto, saveAlbum, deleteAlbum,
    removeDemo, importData, clearAll,
    stats: {
      totalEntries: entries.length,
      totalPhotos: photos.length,
      totalWords: entries.reduce((n, e) => n + wordCount(e.content), 0),
    },
  }), [entries, photos, albums, prefs, ready, toast, notify, setPrefs, saveEntry, deleteEntry, savePhoto, deletePhoto, saveAlbum, deleteAlbum, removeDemo, importData, clearAll])

  return <DaybookContext.Provider value={value}>{children}</DaybookContext.Provider>
}

export function useDaybook() {
  const ctx = useContext(DaybookContext)
  if (!ctx) throw new Error('useDaybook must be used inside DaybookProvider')
  return ctx
}
