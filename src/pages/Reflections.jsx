import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Flame, Images, PenLine } from 'lucide-react'
import { useDaybook } from '../hooks/useDaybook'
import { monthlyActivity, moodDistribution, streaks, topTags } from '../utils/stats'
import { wordCount } from '../utils/text'

export default function Reflections() {
  const { entries, photos, stats } = useDaybook()
  const streak = useMemo(() => streaks(entries), [entries])
  const activity = useMemo(() => monthlyActivity(entries), [entries])
  const moods = useMemo(() => moodDistribution(entries), [entries])
  const tags = useMemo(() => topTags(entries), [entries])
  const maxCount = Math.max(1, ...activity.map((a) => a.count))
  const maxMood = Math.max(1, ...moods.map((m) => m.count))
  const maxTag = Math.max(1, ...tags.map((t) => t.count))
  const activeDays = streak.days.length

  const cards = [
    { label: 'Total entries', value: stats.totalEntries, icon: BookOpen },
    { label: 'Words written', value: stats.totalWords.toLocaleString(), icon: PenLine },
    { label: 'Photographs', value: stats.totalPhotos, icon: Images },
    { label: 'Days written', value: activeDays, icon: Flame },
  ]

  return (
    <div className="animate-fade-up space-y-8">
      <header>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[.22em] text-accent">Looking back</p>
        <h1 className="page-title">Reflections</h1>
        <p className="subtle mt-2">A quiet look at the life you have been recording.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => <div key={label} className="card p-5"><Icon size={18} className="text-accent" strokeWidth={1.6} /><p className="mt-5 font-serif text-3xl">{value}</p><p className="mt-1 text-xs text-muted">{label}</p></div>)}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-5 sm:p-7">
          <div className="mb-6 flex items-end justify-between"><h2 className="font-serif text-2xl">Monthly writing activity</h2><span className="text-xs text-muted">Last 12 months</span></div>
          <div className="flex h-56 items-end gap-2 sm:gap-3">
            {activity.map((a) => (
              <div key={a.key} className="group flex flex-1 flex-col items-center justify-end gap-2" title={`${a.label} ${a.year}: ${a.count} entries, ${a.words} words`}>
                <span className="text-[10px] font-semibold text-muted opacity-0 transition group-hover:opacity-100">{a.count || ''}</span>
                <div className="w-full max-w-9 rounded-t-md bg-accent/25 transition-all duration-500 group-hover:bg-accent" style={{ height: `${Math.max(a.count ? 8 : 3, (a.count / maxCount) * 100)}%` }} />
                <span className="text-[10px] text-muted">{a.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-5 border-t border-line pt-4 text-xs text-muted">Total in this period: <span className="font-semibold text-ink">{activity.reduce((n, a) => n + a.count, 0)} entries · {activity.reduce((n, a) => n + a.words, 0).toLocaleString()} words</span></p>
        </section>

        <section className="card p-5 sm:p-7">
          <h2 className="mb-6 font-serif text-2xl">Mood distribution</h2>
          {moods.length ? <div className="space-y-4">{moods.map((m) => (
            <div key={m.id}>
              <div className="mb-1.5 flex justify-between text-xs"><span>{m.emoji} {m.label}</span><span className="text-muted">{m.count}</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-raised"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${(m.count / maxMood) * 100}%`, backgroundColor: m.color }} /></div>
            </div>
          ))}</div> : <p className="text-sm text-muted">Write a few entries to see your moods here.</p>}
          <div className="mt-7 border-t border-line pt-5 text-center">
            <p className="text-xs text-muted">Current streak</p>
            <p className="mt-1 font-serif text-3xl text-accent">{streak.current} <span className="text-base">{streak.current === 1 ? 'day' : 'days'}</span></p>
            <p className="mt-1 text-xs text-muted">Longest: {streak.longest} days</p>
          </div>
        </section>
      </div>

      <section className="card p-5 sm:p-7">
        <h2 className="mb-5 font-serif text-2xl">Most used tags</h2>
        {tags.length ? <div className="flex flex-wrap gap-3">{tags.map((t) => (
          <button key={t.tag} className="rounded-xl border border-line bg-raised px-4 py-3 text-left transition hover:border-accent/50" title={`${t.count} entries`}>
            <span className="text-sm font-medium text-accent">#{t.tag}</span>
            <span className="ml-3 text-xs text-muted">{t.count}</span>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface"><div className="h-full rounded-full bg-accent/60" style={{ width: `${(t.count / maxTag) * 100}%` }} /></div>
          </button>
        ))}</div> : <p className="text-sm text-muted">Tags you add to entries will appear here.</p>}
        <p className="mt-6 flex items-center gap-2 text-xs text-muted"><PenLine size={13} className="text-accent" /> Average entry length: {entries.length ? Math.round(stats.totalWords / entries.length) : 0} words</p>
      </section>

      <div className="flex justify-center"><Link to="/timeline" className="btn-ghost">Browse your archive →</Link></div>
    </div>
  )
}
