import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Check, ChevronLeft, Download, Expand, ImagePlus, Minimize2, PenLine, Save, Search, Trash2, X } from 'lucide-react'
import { useDaybook } from '../hooks/useDaybook'
import { MOODS, WEATHER } from '../utils/constants'
import { dateKey, formatDate } from '../utils/date'
import { readingTime, uid, wordCount } from '../utils/text'
import { fileToDataUrl } from '../utils/image'
import { exportEntry } from '../utils/export'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

const blank = (date) => ({ title: '', date: date || dateKey(), content: '', mood: 'reflective', weather: '', location: '', tags: [], photoIds: [] })
const draftKey = (id) => `daybook:draft:${id || 'new'}`

export default function Journal() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { entries, photos, ready, saveEntry, deleteEntry, savePhoto, notify } = useDaybook()
  const [form, setForm] = useState(() => blank(searchParams.get('date') || dateKey()))
  const [initialized, setInitialized] = useState(false)
  const [focus, setFocus] = useState(false)
  const [draftSavedAt, setDraftSavedAt] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [photoModal, setPhotoModal] = useState(false)
  const [photoSearch, setPhotoSearch] = useState('')
  const [uploading, setUploading] = useState(false)
  const [query, setQuery] = useState('')
  const [filterMood, setFilterMood] = useState('')
  const [filterTag, setFilterTag] = useState('')
  const [tagInput, setTagInput] = useState('')
  const fileRef = useRef(null)
  const skipDraft = useRef(false)

  const existing = id ? entries.find((e) => e.id === id) : null

  useEffect(() => { setInitialized(false); setFocus(false) }, [id])

  useEffect(() => {
    if (!ready || initialized) return
    let next = blank(searchParams.get('date') || dateKey())
    if (existing) next = { ...blank(existing.date), ...existing }
    try {
      const raw = localStorage.getItem(draftKey(id))
      if (raw) {
        const draft = JSON.parse(raw)
        if (!existing || (draft.updatedAt || '') > (existing.updatedAt || '')) next = { ...next, ...draft.form }
      }
    } catch { /* ignore bad draft */ }
    setForm(next)
    setTagInput('')
    skipDraft.current = false
    setInitialized(true)
  }, [ready, initialized, existing, id, searchParams])

  useEffect(() => {
    if (!initialized || saving || skipDraft.current) return
    const timer = setTimeout(() => {
      localStorage.setItem(draftKey(id), JSON.stringify({ form, updatedAt: new Date().toISOString() }))
      setDraftSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }, 800)
    return () => clearTimeout(timer)
  }, [form, initialized, id, saving])

  const update = (patch) => { skipDraft.current = false; setForm((f) => ({ ...f, ...patch })) }

  const addTags = (raw) => {
    const parts = raw.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean)
    if (parts.length) update({ tags: [...new Set([...(form.tags || []), ...parts])] })
    setTagInput('')
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const record = await saveEntry({ ...form, id: id || undefined, tags: form.tags || [] })
      skipDraft.current = true
      localStorage.removeItem(draftKey(id))
      setDraftSavedAt('')
      if (!id) navigate(`/journal/${record.id}`, { replace: true })
      notify('Entry saved to your journal')
    } catch (e) { notify(`Could not save: ${e.message}`) }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!id) return
    await deleteEntry(id)
    localStorage.removeItem(draftKey(id))
    notify('Entry deleted')
    navigate('/timeline')
  }

  const handleUploads = async (files) => {
    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        const imageData = await fileToDataUrl(file)
        const photo = await savePhoto({ albumId: '', date: form.date, caption: file.name.replace(/\.[^.]+$/, ''), imageData })
        update({ photoIds: [...new Set([...(form.photoIds || []), photo.id])] })
      }
      notify('Photograph added to this entry')
    } catch (e) { notify(e.message) }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = '' }
  }

  const allTags = useMemo(() => [...new Set(entries.flatMap((e) => e.tags || []))].sort(), [entries])
  const filtered = useMemo(() => [...entries]
    .filter((e) => !query || `${e.title} ${e.content} ${(e.tags || []).join(' ')}`.toLowerCase().includes(query.toLowerCase()))
    .filter((e) => !filterMood || e.mood === filterMood)
    .filter((e) => !filterTag || (e.tags || []).includes(filterTag))
    .sort((a, b) => b.date.localeCompare(a.date)), [entries, query, filterMood, filterTag])
  const selectedPhotos = (form.photoIds || []).map((pid) => photos.find((p) => p.id === pid)).filter(Boolean)
  const library = photos.filter((p) => (p.caption || '').toLowerCase().includes(photoSearch.toLowerCase()))

  return (
    <div className="animate-fade-up">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/timeline" className="mb-2 inline-flex items-center gap-1 text-xs text-muted hover:text-accent"><ChevronLeft size={14} /> Archive</Link>
          <h1 className="page-title">{existing ? 'Edit entry' : 'A new page'}</h1>
          <p className="subtle mt-1">{existing ? `Written ${formatDate(existing.date)}` : 'Take a breath. This moment is yours.'}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {existing && <>
            <button onClick={() => exportEntry(existing, photos, 'txt')} className="btn-ghost !px-3" title="Export as text"><Download size={16} /></button>
            <button onClick={() => exportEntry(existing, photos, 'md')} className="btn-ghost !px-3" title="Export as Markdown"><span className="text-xs font-bold">MD</span></button>
            <button onClick={() => setConfirmDelete(true)} className="btn-ghost !px-3 text-red-600" title="Delete entry"><Trash2 size={16} /></button>
          </>}
          <button onClick={() => setFocus((f) => !f)} className="btn-ghost !px-3" title={focus ? 'Show sidebar' : 'Distraction-free writing'}>{focus ? <Minimize2 size={16} /> : <Expand size={16} />}</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary"><Save size={16} /> {saving ? 'Saving…' : 'Save entry'}</button>
        </div>
      </div>

      {confirmDelete && <ConfirmDialog title="Delete this entry?" message="This cannot be undone. The entry will be permanently removed from this device." confirmLabel="Delete entry" onConfirm={handleDelete} onClose={() => setConfirmDelete(false)} />}

      <div className={`grid gap-6 transition-all ${focus ? 'lg:grid-cols-1' : 'lg:grid-cols-[1fr_300px]'}`}>
        <div className="card p-5 sm:p-8 lg:p-10">
          <input value={form.title} onChange={(e) => update({ title: e.target.value })}
            placeholder="Give this day a title…" className="w-full border-none bg-transparent font-serif text-3xl leading-tight outline-none placeholder:text-muted/50 sm:text-4xl" />
          <div className="mt-4 flex flex-wrap items-center gap-3 border-b border-line pb-6 text-xs text-muted">
            <input type="date" value={form.date} onChange={(e) => update({ date: e.target.value })} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs outline-none focus:border-accent" />
            <span>·</span><span>{formatDate(form.date, { weekday: 'long' })}</span>
            {draftSavedAt && <span className="ml-auto flex items-center gap-1 text-accent"><Check size={13} /> Draft saved {draftSavedAt}</span>}
          </div>

          <textarea value={form.content} onChange={(e) => update({ content: e.target.value })}
            placeholder="Dear day, today…" rows={16}
            className="journal-paper mt-7 min-h-[360px] w-full resize-y border-none bg-transparent font-serif text-lg leading-relaxed outline-none placeholder:italic placeholder:text-muted/50 sm:text-xl" />

          <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-line pt-4 text-xs text-muted">
            <span>{wordCount(form.content)} words</span><span>·</span><span>{readingTime(form.content)} min read</span>
          </div>

          <div className="mt-8 grid gap-6 border-t border-line pt-7 sm:grid-cols-2">
            <div>
              <label className="label">Mood</label>
              <div className="flex flex-wrap gap-2">
                {MOODS.map((m) => <button key={m.id} type="button" onClick={() => update({ mood: m.id })}
                  className={`rounded-full border px-3 py-1.5 text-xs transition ${form.mood === m.id ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:border-accent/50'}`}>
                  {m.emoji} {m.label}
                </button>)}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Weather</label><select value={form.weather} onChange={(e) => update({ weather: e.target.value })} className="input !py-2.5"><option value="">Optional</option>{WEATHER.map((w) => <option key={w}>{w}</option>)}</select></div>
              <div><label className="label">Location</label><input value={form.location} onChange={(e) => update({ location: e.target.value })} placeholder="Where were you?" className="input !py-2.5" /></div>
            </div>
          </div>

          <div className="mt-6">
            <label className="label">Tags</label>
            <div className="flex flex-wrap items-center gap-2">
              {(form.tags || []).map((tag) => <button key={tag} onClick={() => update({ tags: form.tags.filter((t) => t !== tag) })} className="chip hover:border-accent hover:text-accent" title="Remove tag">#{tag} <X size={11} /></button>)}
              <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTags(tagInput) } }} onBlur={() => tagInput && addTags(tagInput)}
                placeholder="Add a tag, press Enter" className="min-w-[180px] flex-1 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted/60" />
            </div>
          </div>

          <div className="mt-7 border-t border-line pt-6">
            <div className="mb-3 flex items-center justify-between">
              <label className="label !mb-0">Photographs</label>
              <button onClick={() => setPhotoModal(true)} className="btn-soft !py-2"><ImagePlus size={15} /> Attach photos</button>
            </div>
            {selectedPhotos.length ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {selectedPhotos.map((p) => <div key={p.id} className="group relative aspect-square overflow-hidden rounded-xl bg-raised">
                  <img src={p.imageData} alt={p.caption} className="h-full w-full object-cover" />
                  <button onClick={() => update({ photoIds: form.photoIds.filter((x) => x !== p.id) })} className="absolute right-1.5 top-1.5 rounded-full bg-ink/70 p-1 text-white opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100" title="Detach"><X size={13} /></button>
                </div>)}
              </div>
            ) : <p className="text-sm text-muted">No photographs attached to this entry yet.</p>}
          </div>
        </div>

        {!focus && (
          <aside className="space-y-5">
            <div className="card p-5">
              <h2 className="mb-4 font-serif text-lg">Find an entry</h2>
              <div className="relative"><Search size={15} className="absolute left-3 top-3 text-muted" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search words, titles, tags" className="input !py-2.5 !pl-9" /></div>
              <select value={filterMood} onChange={(e) => setFilterMood(e.target.value)} className="input mt-3 !py-2.5"><option value="">All moods</option>{MOODS.map((m) => <option key={m.id} value={m.id}>{m.emoji} {m.label}</option>)}</select>
              <select value={filterTag} onChange={(e) => setFilterTag(e.target.value)} className="input mt-3 !py-2.5"><option value="">All tags</option>{allTags.map((t) => <option key={t} value={t}>#{t}</option>)}</select>
              <div className="mt-4 max-h-[420px] space-y-1 overflow-y-auto pr-1">
                {filtered.map((e) => <Link key={e.id} to={`/journal/${e.id}`} className={`block rounded-xl px-3 py-2.5 transition hover:bg-raised ${e.id === id ? 'bg-accent/10' : ''}`}>
                  <p className="truncate text-sm font-medium">{e.title || 'Untitled entry'}</p>
                  <p className="text-[11px] text-muted">{formatDate(e.date, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                </Link>)}
                {!filtered.length && <p className="py-3 text-center text-xs text-muted">No entries found.</p>}
              </div>
            </div>
            <div className="card bg-raised/60 p-5">
              <p className="flex items-center gap-2 text-sm font-medium"><PenLine size={15} className="text-accent" /> Autosave is on</p>
              <p className="mt-2 text-xs leading-relaxed text-muted">Your draft is saved in this browser as you write. Use Save entry to keep it permanently in your journal.</p>
            </div>
          </aside>
        )}
      </div>

      {photoModal && (
        <Modal title="Attach photographs" wide onClose={() => setPhotoModal(false)}>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <button onClick={() => fileRef.current?.click()} disabled={uploading} className="btn-primary"><ImagePlus size={16} /> {uploading ? 'Adding…' : 'Upload new'}</button>
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => handleUploads(e.target.files)} />
            <div className="relative flex-1 min-w-[180px]"><Search size={15} className="absolute left-3 top-3 text-muted" /><input value={photoSearch} onChange={(e) => setPhotoSearch(e.target.value)} placeholder="Search your photographs" className="input !py-2.5 !pl-9" /></div>
          </div>
          {library.length ? (
            <div className="grid max-h-[55vh] grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-5">
              {library.map((p) => {
                const attached = (form.photoIds || []).includes(p.id)
                return <button key={p.id} onClick={() => update({ photoIds: attached ? form.photoIds.filter((x) => x !== p.id) : [...(form.photoIds || []), p.id] })}
                  className={`relative aspect-square overflow-hidden rounded-xl border-2 ${attached ? 'border-accent' : 'border-transparent'}`}>
                  <img src={p.imageData} alt={p.caption} className="h-full w-full object-cover" />
                  {attached && <span className="absolute inset-0 flex items-center justify-center bg-accent/25"><Check size={22} className="text-white" /></span>}
                </button>
              })}
            </div>
          ) : <p className="py-8 text-center text-sm text-muted">No photographs in your library yet. Upload one to get started.</p>}
          <div className="mt-5 flex justify-end"><button onClick={() => setPhotoModal(false)} className="btn-primary">Done</button></div>
        </Modal>
      )}
    </div>
  )
}
