import { Link } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import { excerpt } from '../utils/text'
import { formatDate } from '../utils/date'
import { moodById } from '../utils/constants'

export default function EntryCard({ entry, photos = [] }) {
  const mood = moodById(entry.mood)
  const cover = photos.find((p) => p.id === entry.photoIds?.[0])
  return (
    <Link to={`/journal/${entry.id}`} className="group card block overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-accent">
            <CalendarDays size={13} /> {formatDate(entry.date, { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
          <h3 className="font-serif text-xl leading-snug group-hover:text-accent">{entry.title || 'Untitled entry'}</h3>
        </div>
        <ArrowUpRight size={17} className="mt-1 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
      </div>
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{excerpt(entry.content, 180) || 'No words yet.'}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
        {mood && <span className="chip !py-0.5">{mood.emoji} {mood.label}</span>}
        {entry.location && <span className="flex items-center gap-1"><MapPin size={12} /> {entry.location}</span>}
        {entry.tags?.slice(0, 2).map((tag) => <span key={tag}>#{tag}</span>)}
      </div>
      {cover && <img src={cover.imageData} alt="" className="mt-4 h-32 w-full rounded-xl object-cover" />}
    </Link>
  )
}
