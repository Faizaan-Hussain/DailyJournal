import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, CalendarPlus, Flame, PenLine } from 'lucide-react'
import { useDaybook } from '../hooks/useDaybook'
import { calendarDays, dateKey, formatDate, MONTHS, WEEKDAYS } from '../utils/date'
import { moodById } from '../utils/constants'
import { excerpt, wordCount } from '../utils/text'
import { streaks } from '../utils/stats'

export default function CalendarPage() {
  const { entries, photos } = useDaybook()
  const navigate = useNavigate()
  const today = dateKey()
  const initial = new Date()
  const [year, setYear] = useState(initial.getFullYear())
  const [month, setMonth] = useState(initial.getMonth())
  const [selected, setSelected] = useState(today)

  const days = calendarDays(year, month)
  const byDate = useMemo(() => {
    const map = new Map()
    for (const e of entries) map.set(e.date, [...(map.get(e.date) || []), e])
    return map
  }, [entries])
  const monthEntries = entries.filter((e) => e.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`))
  const selectedEntries = byDate.get(selected) || []
  const streak = streaks(entries)

  const shift = (delta) => {
    const d = new Date(year, month + delta, 1)
    setYear(d.getFullYear()); setMonth(d.getMonth())
  }

  return (
    <div className="animate-fade-up">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div><p className="mb-2 text-xs font-semibold uppercase tracking-[.22em] text-accent">Life in days</p><h1 className="page-title">Calendar</h1><p className="subtle mt-2">Every marked day holds a page of your story.</p></div>
        <button onClick={() => navigate(`/journal?date=${selected}`)} className="btn-primary"><CalendarPlus size={17} /> Write for {formatDate(selected, { month: 'short', day: 'numeric' })}</button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="card p-4 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-2">
            <h2 className="font-serif text-2xl">{MONTHS[month]} <span className="text-muted">{year}</span></h2>
            <div className="flex gap-2">
              <button onClick={() => shift(-1)} className="btn-ghost !px-3" aria-label="Previous month"><ArrowLeft size={17} /></button>
              <button onClick={() => { const d = new Date(); setYear(d.getFullYear()); setMonth(d.getMonth()); setSelected(dateKey(d)) }} className="btn-ghost">Today</button>
              <button onClick={() => shift(1)} className="btn-ghost !px-3" aria-label="Next month"><ArrowRight size={17} /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {WEEKDAYS.map((d) => <div key={d} className="pb-2 text-center text-[10px] font-semibold uppercase tracking-wider text-muted sm:text-xs">{d}</div>)}
            {days.map((d) => {
              const count = byDate.get(d.key)?.length || 0
              const isSelected = d.key === selected
              const isToday = d.key === today
              return (
                <button key={d.key} onClick={() => { setSelected(d.key); if (!d.inMonth) { const p = new Date(d.key + 'T00:00:00'); setYear(p.getFullYear()); setMonth(p.getMonth()) } }}
                  className={`relative flex aspect-square min-h-[44px] flex-col items-center justify-center rounded-xl text-sm transition sm:min-h-[62px] ${!d.inMonth ? 'text-muted/40' : ''} ${isSelected ? 'bg-accent text-white shadow-soft dark:text-[#241f1a]' : 'hover:bg-raised'} ${isToday && !isSelected ? 'ring-1 ring-accent text-accent' : ''}`}>
                  <span className={isSelected ? 'font-bold' : count ? 'font-semibold' : ''}>{d.day}</span>
                  {count > 0 && <span className={`mt-1 h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-accent'}`} />}
                </button>
              )
            })}
          </div>
          <div className="mt-5 flex flex-wrap gap-4 border-t border-line pt-4 text-xs text-muted">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent" /> Has an entry</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-accent" /> Today</span>
          </div>
        </section>

        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-accent">Selected day</p>
            <h2 className="mt-2 font-serif text-2xl">{formatDate(selected, { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
            <div className="mt-5 space-y-3">
              {selectedEntries.map((e) => {
                const mood = moodById(e.mood)
                const cover = photos.find((p) => p.id === e.photoIds?.[0])
                return (
                  <Link key={e.id} to={`/journal/${e.id}`} className="block rounded-xl border border-line p-4 transition hover:border-accent/50 hover:bg-raised/50">
                    <div className="flex items-center justify-between gap-2"><p className="font-serif text-lg">{e.title || 'Untitled entry'}</p><span>{mood?.emoji}</span></div>
                    {cover && <img src={cover.imageData} alt="" className="mt-3 h-24 w-full rounded-lg object-cover" />}
                    <p className="mt-2 text-xs leading-relaxed text-muted">{excerpt(e.content, 110) || 'No words yet.'}</p>
                  </Link>
                )
              })}
              {!selectedEntries.length && <div className="rounded-xl border border-dashed border-line p-6 text-center"><p className="text-sm text-muted">Nothing written on this day.</p><button onClick={() => navigate(`/journal?date=${selected}`)} className="btn-soft mt-4"><PenLine size={15} /> Write an entry</button></div>}
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="mb-4 font-serif text-xl">This month at a glance</h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div><p className="font-serif text-2xl text-accent">{monthEntries.length}</p><p className="mt-1 text-[11px] text-muted">Entries</p></div>
              <div><p className="font-serif text-2xl text-accent">{monthEntries.reduce((n, e) => n + wordCount(e.content), 0)}</p><p className="mt-1 text-[11px] text-muted">Words</p></div>
              <div><p className="font-serif text-2xl text-accent">{streak.current}</p><p className="mt-1 text-[11px] text-muted">Day streak</p></div>
            </div>
            <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-xs text-muted"><Flame size={14} className="text-accent" /> Longest streak so far: {streak.longest} days</p>
            <Link to="/timeline" className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"><BookOpen size={14} /> Browse the full archive</Link>
          </section>
        </div>
      </div>
    </div>
  )
}
