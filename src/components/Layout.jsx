import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { BookOpen, CalendarDays, Images, LayoutDashboard, Menu, Moon, Settings as SettingsIcon, Sun, TrendingUp, X, Clock3 } from 'lucide-react'
import { useDaybook } from '../hooks/useDaybook'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/journal', label: 'Write', icon: BookOpen },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/album', label: 'Memory Album', icon: Images },
  { to: '/timeline', label: 'Timeline', icon: Clock3 },
  { to: '/reflections', label: 'Reflections', icon: TrendingUp },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
]

function NavItems({ onNavigate }) {
  return links.map(({ to, label, icon: Icon }) => (
    <NavLink
      key={to} to={to} end={to === '/'} onClick={onNavigate}
      className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${isActive ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-raised hover:text-ink'}`}
    >
      <Icon size={18} strokeWidth={1.8} />
      <span>{label}</span>
    </NavLink>
  ))
}

export default function Layout({ children }) {
  const [open, setOpen] = useState(false)
  const { prefs, setPrefs, toast, stats } = useDaybook()
  const location = useLocation()

  const themeButton = (
    <button className="btn-ghost !px-2.5" title={prefs.theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
      onClick={() => setPrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}>
      {prefs.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  )

  return (
    <div className="min-h-screen bg-paper">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface px-5 py-7 lg:flex">
        <div className="mb-10 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-lg font-semibold text-white dark:text-[#241f1a]">D</div>
          <div>
            <p className="font-serif text-xl tracking-wide">Daybook</p>
            <p className="text-[10px] uppercase tracking-[.28em] text-muted">Your private archive</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1"><NavItems /></nav>
        <div className="rounded-2xl border border-line bg-raised p-4">
          <div className="flex items-center gap-3">
            {prefs.profilePhoto
              ? <img src={prefs.profilePhoto} alt="Profile" className="h-10 w-10 rounded-full object-cover" />
              : <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 font-serif text-lg text-accent">{(prefs.name || 'Y').charAt(0).toUpperCase()}</div>}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{prefs.name || 'Your journal'}</p>
              <p className="text-xs text-muted">{stats.totalEntries} entries · {stats.totalPhotos} photos</p>
            </div>
          </div>
          <div className="mt-3 flex justify-end">{themeButton}</div>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface/90 px-4 py-3 backdrop-blur lg:hidden">
        <button onClick={() => setOpen(true)} className="btn-ghost !px-2.5" aria-label="Open menu"><Menu size={20} /></button>
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent font-serif text-sm text-white dark:text-[#241f1a]">D</span>
          <span className="font-serif text-lg">Daybook</span>
        </div>
        {themeButton}
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[82%] max-w-xs overflow-y-auto border-r border-line bg-surface p-5 shadow-lift animate-fade-in">
            <div className="mb-8 flex items-center justify-between">
              <p className="font-serif text-xl">Daybook</p>
              <button onClick={() => setOpen(false)} className="btn-ghost !px-2"><X size={18} /></button>
            </div>
            <nav className="flex flex-col gap-1" key={location.pathname}><NavItems onNavigate={() => setOpen(false)} /></nav>
            <p className="mt-10 px-3 text-xs text-muted">Private by design. Your words stay on this device.</p>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:ml-64 lg:max-w-none lg:px-10 lg:pb-20 lg:pt-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-xl bg-ink px-5 py-3 text-sm font-medium text-paper shadow-lift animate-fade-up">
          {toast}
        </div>
      )}
    </div>
  )
}
