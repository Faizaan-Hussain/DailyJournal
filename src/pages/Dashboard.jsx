import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarDays, Flame, Images, PenLine, Sparkles, Trash2 } from 'lucide-react'
import { useDaybook } from '../hooks/useDaybook'
import { QUOTES, moodById } from '../utils/constants'
import { calendarDays, dateKey, formatDate, greeting, MONTHS } from '../utils/date'
import { streaks } from '../utils/stats'
import EntryCard from '../components/EntryCard'
import Lightbox from '../components/Lightbox'
import ConfirmDialog from '../components/ConfirmDialog'

export default function Dashboard() {
  const { entries, photos, prefs, stats, removeDemo } = useDaybook()
  const today = dateKey()
  const now = new Date()
  const [lightbox, setLightbox] = useState(null)
  const [confirmDemo, setConfirmDemo] = useState(false)

  const sortedEntries = useMemo(() => [...entries].sort((a, b) => b.date.localeCompare(a.date)), [entries])
  const todayEntry = entries.find((e) => e.date === today)
  const streak = useMemo(() => streaks(entries), [entries])
  const quote = QUOTES[now.getDate() % QUOTES.length]
  const thisMonth = entries.filter((e) => e.date.startsWith(today.slice(0, 7)))
  const featured = thisMonth[0] || sortedEntries[0]
  const featuredPhoto = photos.find((p) => p.id === featured?.photoIds?.[0]) || photos[photos.length - 1]
  const calendar = calendarDays(now.getFullYear(), now.getMonth())
  const entryDates = new Set(entries.map((e) => e.date))
  const recentPhotos = [...photos].reverse().slice(0, 6)
  const hasDemo = entries.some((e) => e.demo || e.tags?.includes('demo'))

  return (
    <div className="space-y-8 animate-fade-up">
      {hasDemo && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/20 bg-accent/5 px-5 py-3.5">
          <p className="text-sm text-muted"><span className="font-semibold text-accent">Demo content</span> is included to show you how Daybook works. Remove it whenever you like.</p>
          <button onClick={() => setConfirmDemo(true)} className="btn-ghost !py-2 text-xs"><Trash2 size={14} /> Remove demo entries</button>
        </div>
      )}
      {confirmDemo && <ConfirmDialog title="Remove demo content?" message="Only entries marked as demo will be deleted. Your own writing is safe." confirmLabel="Remove demo" onConfirm={removeDemo} onClose={() => setConfirmDemo(false)} />}

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[.22em] text-accent">{formatDate(today, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
          <h1 className="page-title">{greeting()}{prefs.name ? `, ${prefs.name.split(' ')[0]}` : ''}.</h1>
          <p className="subtle mt-2">A quiet place to keep the days that matter.</p>
        </div>
        <Link to={`/journal${todayEntry ? `/${todayEntry.id}` : `?date=${today}`}`} className="btn-primary">
          <PenLine size={17} /> {todayEntry ? "Continue today's entry" : "Write today's entry"}
        </Link>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="card relative overflow-hidden p-7 sm:p-9">
          <Sparkles size={20} className="text-accent" />
          <blockquote className="mt-5 font-serif text-2xl italic leading-relaxed sm:text-3xl">“{quote.text}”</blockquote>
          <p className="mt-5 text-xs uppercase tracking-[.18em] text-muted">— {quote.author}</p>
          <div className="pointer-events-none absolute -bottom-12 -right-10 h-44 w-44 rounded-full border border-line/70" />
          <div className="pointer-events-none absolute -bottom-5 -right-3 h-28 w-28 rounded-full border border-line/70" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Journal entries', value: stats.totalEntries, icon: BookOpen },
            { label: 'Photographs', value: stats.totalPhotos, icon: Images },
            { label: 'Current streak', value: `${streak.current} ${streak.current === 1 ? 'day' : 'days'}`, icon: Flame },
            { label: 'Words written', value: stats.totalWords.toLocaleString(), icon: PenLine },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="card flex flex-col justify-between p-5">
              <Icon size={18} className="text-accent" strokeWidth={1.6} />
              <div className="mt-5"><p className="font-serif text-2xl">{value}</p><p className="mt-1 text-xs text-muted">{label}</p></div>
            </div>
          ))}
        </div>
      </div>

      <section className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-2xl">Recent entries</h2>
            <Link to="/timeline" className="flex items-center gap-1 text-xs font-semibold text-accent hover:underline">View all <ArrowRight size={14} /></Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {sortedEntries.slice(0, 4).map((e) => <EntryCard key={e.id} entry={e} photos={photos} />)}
            {!sortedEntries.length && <p className="card col-span-full p-8 text-center text-sm text-muted">Your journal is waiting for its first entry.</p>}
          </div>
        </div>
        <div className="space-y-5">
          <div className="card p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-xl">{MONTHS[now.getMonth()]} preview</h2>
              <Link to="/calendar" className="text-xs font-semibold text-accent hover:underline">Open calendar</Link>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className="py-1 text-muted">{d}</span>)}
              {calendar.map((d) => {
                const has = entryDates.has(d.key)
                return <Link key={d.key} to={`/journal?date=${d.key}`} title={`${formatDate(d.key)}${has ? ' · has an entry' : ''}`}
                  className={`flex aspect-square items-center justify-center rounded-lg text-xs transition hover:bg-raised ${!d.inMonth ? 'text-muted/40' : ''} ${d.key === today ? 'bg-accent font-bold text-white dark:text-[#241f1a]' : has ? 'font-semibold text-accent' : ''}`}>
                  {d.day}
                </Link>
              })}
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs text-muted"><span className="h-1.5 w-1.5 rounded-full bg-accent" /> Days with an entry</p>
          </div>
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-5 pt-5">
              <h2 className="font-serif text-xl">Recent photographs</h2>
              <Link to="/album" className="text-xs font-semibold text-accent hover:underline">Album</Link>
            </div>
            {recentPhotos.length ? (
              <div className="grid grid-cols-3 gap-1.5 p-4">
                {recentPhotos.map((photo, i) => <button key={photo.id} onClick={() => setLightbox(i)} className="aspect-square overflow-hidden rounded-lg bg-raised"><img src={photo.imageData} alt={photo.caption || 'Memory'} className="h-full w-full object-cover transition duration-300 hover:scale-105" /></button>)}
              </div>
            ) : <p className="px-5 pb-6 pt-3 text-sm text-muted">No photographs yet — add some in the Memory Album.</p>}
          </div>
        </div>
      </section>

      {featured && (
        <section className="card grid overflow-hidden md:grid-cols-2">
          <div className="min-h-[220px] bg-raised">
            {featuredPhoto ? <img src={featuredPhoto.imageData} alt="Featured memory" className="h-full w-full object-cover" /> : (
              <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-2 text-muted"><CalendarDays size={30} strokeWidth={1.2} /><p className="font-serif italic">This month's pages</p></div>
            )}
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-9">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-accent">This month's memory</p>
            <h2 className="mt-3 font-serif text-2xl">{featured.title || 'Untitled entry'}</h2>
            <p className="mt-1 text-sm text-muted">{formatDate(featured.date)} {moodById(featured.mood)?.emoji}</p>
            <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-muted">{featured.content}</p>
            <Link to={`/journal/${featured.id}`} className="btn-soft mt-6 self-start">Read entry <ArrowRight size={15} /></Link>
          </div>
        </section>
      )}

      {lightbox !== null && <Lightbox photos={recentPhotos} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(null)} />}
    </div>
  )
}
