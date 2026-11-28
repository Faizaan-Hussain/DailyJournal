import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Download, MapPin, Search } from 'lucide-react'
import { useDaybook } from '../hooks/useDaybook'
import { MOODS, moodById } from '../utils/constants'
import { formatDate, MONTHS } from '../utils/date'
import { excerpt, wordCount } from '../utils/text'
import { exportEntry } from '../utils/export'
import Modal from '../components/Modal'
import Lightbox from '../components/Lightbox'

export default function Timeline() {
  const { entries, photos } = useDaybook()
  const [query, setQuery] = useState('')
  const [year, setYear] = useState('')
  const [month, setMonth] = useState('')
  const [mood, setMood] = useState('')
  const [tag, setTag] = useState('')
  const [openEntry, setOpenEntry] = useState(null)
  const [lightbox, setLightbox] = useState(null)

  const years = useMemo(() => [...new Set(entries.map((e) => e.date.slice(0, 4)))].sort().reverse(), [entries])
  const allTags = useMemo(() => [...new Set(entries.flatMap((e) => e.tags || []))].sort(), [entries])

  const filtered = useMemo(() => [...entries]
    .filter((e) => !year || e.date.startsWith(year))
    .filter((e) => !month || e.date.slice(5, 7) === month)
    .filter((e) => !mood || e.mood === mood)
    .filter((e) => !tag || (e.tags || []).includes(tag))
    .filter((e) => !query || `${e.title} ${e.content} ${(e.tags || []).join(' ')} ${e.location || ''}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date)), [entries, year, month, mood, tag, query])

  const grouped = useMemo(() => {
    const groups = []
    for (const e of filtered) {
      const y = e.date.slice(0, 4)
      const m = e.date.slice(5, 7)
      let yearGroup = groups.find((g) => g.year === y)
      if (!yearGroup) { yearGroup = { year: y, months: [] }; groups.push(yearGroup) }
      let monthGroup = yearGroup.months.find((g) => g.month === m)
      if (!monthGroup) { monthGroup = { month: m, entries: [] }; yearGroup.months.push(monthGroup) }
      monthGroup.entries.push(e)
    }
    return groups
  }, [filtered])

  const openPhotos = openEntry ? (openEntry.photoIds || []).map((id) => photos.find((p) => p.id === id)).filter(Boolean) : []

  return (
    <div className="animate-fade-up">
      <header className="mb-7">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[.22em] text-accent">Your life archive</p>
        <h1 className="page-title">Timeline</h1>
        <p className="subtle mt-2">{entries.length} pages written across {years.length || 0} {years.length === 1 ? 'year' : 'years'}.</p>
      </header>

      <div className="card mb-8 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2"><Search size={16} className="absolute left-3 top-3.5 text-muted" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your memories" className="input !pl-10" /></div>
        <select value={year} onChange={(e) => { setYear(e.target.value); setMonth('') }} className="input"><option value="">All years</option>{years.map((y) => <option key={y}>{y}</option>)}</select>
        <select value={month} onChange={(e) => setMonth(e.target.value)} className="input"><option value="">All months</option>{MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, '0')}>{m}</option>)}</select>
        <div className="grid grid-cols-2 gap-3 sm:col-span-2 lg:col-span-1">
          <select value={mood} onChange={(e) => setMood(e.target.value)} className="input"><option value="">All moods</option>{MOODS.map((m) => <option key={m.id} value={m.id}>{m.emoji} {m.label}</option>)}</select>
          <select value={tag} onChange={(e) => setTag(e.target.value)} className="input"><option value="">All tags</option>{allTags.map((t) => <option key={t} value={t}>#{t}</option>)}</select>
        </div>
      </div>

      {grouped.length === 0 && <div className="card py-16 text-center"><BookOpen size={30} className="mx-auto text-accent" strokeWidth={1.2} /><p className="mt-3 font-serif text-xl">No memories match those filters</p><p className="subtle mt-2">Try clearing a filter or search term.</p></div>}

      <div className="space-y-12">
        {grouped.map((yg) => (
          <section key={yg.year}>
            <div className="mb-6 flex items-center gap-4"><h2 className="font-serif text-4xl text-accent">{yg.year}</h2><div className="h-px flex-1 bg-line" /><span className="text-xs text-muted">{yg.months.reduce((n, m) => n + m.entries.length, 0)} entries</span></div>
            <div className="space-y-8 pl-2 sm:pl-6">
              {yg.months.map((mg) => (
                <div key={mg.month} className="relative border-l border-line pl-5 sm:pl-8">
                  <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full border-2 border-paper bg-accent" />
                  <h3 className="mb-4 font-serif text-2xl">{MONTHS[Number(mg.month) - 1]}</h3>
                  <div className="space-y-3">
                    {mg.entries.map((e) => {
                      const moodObj = moodById(e.mood)
                      const cover = photos.find((p) => p.id === e.photoIds?.[0])
                      return (
                        <button key={e.id} onClick={() => setOpenEntry(e)} className="card group flex w-full gap-4 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lift sm:p-5">
                          <div className="w-12 shrink-0 text-center"><p className="font-serif text-2xl leading-none">{Number(e.date.slice(8, 10))}</p><p className="mt-1 text-[10px] uppercase tracking-wider text-muted">{formatDate(e.date, { weekday: 'short' })}</p></div>
                          <div className="min-w-0 flex-1 border-l border-line pl-4">
                            <div className="flex flex-wrap items-center gap-2"><h4 className="font-serif text-lg group-hover:text-accent">{e.title || 'Untitled entry'}</h4><span className="text-sm">{moodObj?.emoji}</span></div>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted">{excerpt(e.content, 150) || 'No words yet.'}</p>
                            <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-muted">
                              <span>{wordCount(e.content)} words</span>
                              {e.location && <span className="flex items-center gap-1"><MapPin size={11} /> {e.location}</span>}
                              {(e.tags || []).slice(0, 3).map((t) => <span key={t} className="text-accent">#{t}</span>)}
                            </div>
                          </div>
                          {cover && <img src={cover.imageData} alt="" className="hidden h-20 w-20 rounded-xl object-cover sm:block" />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {openEntry && <Modal title={openEntry.title || 'Untitled entry'} wide onClose={() => { setOpenEntry(null); setLightbox(null) }}>
        {lightbox !== null && <Lightbox photos={openPhotos} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(null)} />}
        <p className="text-xs uppercase tracking-[.18em] text-accent">{formatDate(openEntry.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
          {moodById(openEntry.mood) && <span className="chip">{moodById(openEntry.mood).emoji} {moodById(openEntry.mood).label}</span>}
          {openEntry.weather && <span className="chip">{openEntry.weather}</span>}
          {openEntry.location && <span className="chip"><MapPin size={11} /> {openEntry.location}</span>}
          {(openEntry.tags || []).map((t) => <span key={t} className="chip">#{t}</span>)}
        </div>
        <div className="prose-journal mt-6 font-serif text-lg leading-relaxed">{openEntry.content || 'No words yet.'}</div>
        {openPhotos.length > 0 && <div className="mt-7 grid grid-cols-3 gap-3 sm:grid-cols-5">{openPhotos.map((p, i) => <button key={p.id} onClick={() => setLightbox(i)} className="aspect-square overflow-hidden rounded-xl bg-raised"><img src={p.imageData} alt={p.caption} className="h-full w-full object-cover" /></button>)}</div>}
        <div className="mt-8 flex flex-wrap gap-2 border-t border-line pt-5">
          <Link to={`/journal/${openEntry.id}`} className="btn-primary">Edit this entry</Link>
          <button onClick={() => exportEntry(openEntry, photos, 'txt')} className="btn-ghost"><Download size={15} /> Text</button>
          <button onClick={() => exportEntry(openEntry, photos, 'md')} className="btn-ghost"><Download size={15} /> Markdown</button>
        </div>
      </Modal>}
    </div>
  )
}
