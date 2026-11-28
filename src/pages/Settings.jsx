import { useRef, useState } from 'react'
import { Camera, Download, Moon, ShieldCheck, Sun, Trash2, Upload } from 'lucide-react'
import { useDaybook } from '../hooks/useDaybook'
import { fileToDataUrl } from '../utils/image'
import { downloadFile } from '../utils/export'
import ConfirmDialog from '../components/ConfirmDialog'

export default function Settings() {
  const { prefs, setPrefs, entries, photos, albums, importData, clearAll, removeDemo, notify } = useDaybook()
  const [confirm, setConfirm] = useState(null)
  const importRef = useRef(null)
  const profileRef = useRef(null)
  const hasDemo = entries.some((e) => e.demo || e.tags?.includes('demo'))

  const exportJson = () => {
    const payload = {
      format: 'daybook-export', version: 1, exportedAt: new Date().toISOString(),
      prefs, entries, photos, albums,
    }
    downloadFile(`daybook-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2), 'application/json')
    notify('Backup downloaded')
  }

  const handleImport = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      await importData(JSON.parse(text))
    } catch (e) { notify(`Import failed: ${e.message}`) }
    finally { event.target.value = '' }
  }

  const handleProfile = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try { setPrefs({ profilePhoto: await fileToDataUrl(file, 256, 0.85) }); notify('Profile photograph updated') }
    catch (e) { notify(e.message) }
    finally { event.target.value = '' }
  }

  return (
    <div className="animate-fade-up max-w-3xl space-y-7">
      <header><p className="mb-2 text-xs font-semibold uppercase tracking-[.22em] text-accent">Make it yours</p><h1 className="page-title">Settings</h1><p className="subtle mt-2">Everything here stays on this device unless you choose to export it.</p></header>

      <section className="card p-5 sm:p-7">
        <h2 className="mb-5 font-serif text-xl">Your profile</h2>
        <div className="flex flex-wrap items-center gap-5">
          <div className="relative">
            {prefs.profilePhoto
              ? <img src={prefs.profilePhoto} alt="Profile" className="h-20 w-20 rounded-full object-cover" />
              : <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent/15 font-serif text-3xl text-accent">{(prefs.name || 'Y').charAt(0).toUpperCase()}</div>}
            <button onClick={() => profileRef.current?.click()} className="absolute bottom-0 right-0 rounded-full border border-line bg-surface p-2 shadow-soft hover:text-accent" title="Change photograph"><Camera size={14} /></button>
            <input ref={profileRef} type="file" accept="image/*" hidden onChange={handleProfile} />
          </div>
          <div className="min-w-[200px] flex-1"><label className="label">Display name</label><input value={prefs.name} onChange={(e) => setPrefs({ name: e.target.value })} placeholder="Your name" className="input" /><p className="mt-2 text-xs text-muted">Used in your greeting. Nothing is sent anywhere.</p></div>
        </div>
        {prefs.profilePhoto && <button onClick={() => setPrefs({ profilePhoto: '' })} className="btn-ghost mt-4 !py-2 text-xs">Remove profile photograph</button>}
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="mb-5 font-serif text-xl">Appearance</h2>
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => setPrefs({ theme: 'light' })} className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${prefs.theme === 'light' ? 'border-accent bg-accent/10' : 'border-line hover:bg-raised'}`}><Sun size={18} className="text-accent" /><div><p className="text-sm font-semibold">Light</p><p className="text-xs text-muted">Warm ivory</p></div></button>
          <button onClick={() => setPrefs({ theme: 'dark' })} className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${prefs.theme === 'dark' ? 'border-accent bg-accent/10' : 'border-line hover:bg-raised'}`}><Moon size={18} className="text-accent" /><div><p className="text-sm font-semibold">Dark</p><p className="text-xs text-muted">Quiet charcoal</p></div></button>
        </div>
      </section>

      <section className="card p-5 sm:p-7">
        <h2 className="mb-2 font-serif text-xl">Your data</h2>
        <p className="subtle mb-5">Currently storing {entries.length} entries, {photos.length} photographs and {albums.length} albums.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <button onClick={exportJson} className="btn-ghost !justify-start"><Download size={16} /> Export all data (JSON)</button>
          <button onClick={() => importRef.current?.click()} className="btn-ghost !justify-start"><Upload size={16} /> Import a backup</button>
          <input ref={importRef} type="file" accept="application/json,.json" hidden onChange={handleImport} />
          {hasDemo && <button onClick={removeDemo} className="btn-ghost !justify-start"><Trash2 size={16} /> Remove demo content</button>}
          <button onClick={() => setConfirm({ type: 'clear' })} className="btn-danger !justify-start sm:col-span-2"><Trash2 size={16} /> Clear all local data</button>
        </div>
        <p className="mt-5 rounded-xl bg-raised/60 p-4 text-xs leading-relaxed text-muted">Importing replaces everything currently saved, including your settings. Export a backup first if you are unsure. Individual entries can be exported as text or Markdown from the Timeline or Journal pages.</p>
      </section>

      <section className="card flex items-start gap-4 p-5 sm:p-7">
        <ShieldCheck size={22} className="shrink-0 text-accent" strokeWidth={1.5} />
        <div><h2 className="font-serif text-lg">Private by design</h2><p className="mt-1 text-sm leading-relaxed text-muted">Daybook has no account, no server and no tracking. Entries and photographs are stored in your browser's IndexedDB. Clearing your browser data will remove them, so export a backup regularly.</p></div>
      </section>

      {confirm?.type === 'clear' && <ConfirmDialog title="Clear everything?" message="All entries, photographs, albums and preferences saved in this browser will be permanently deleted. This cannot be undone." confirmLabel="Clear all data" onConfirm={clearAll} onClose={() => setConfirm(null)} />}
    </div>
  )
}
