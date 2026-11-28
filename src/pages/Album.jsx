import { useMemo, useState } from 'react'
import { ImagePlus, Images, Pencil, Plus, Star, Trash2, UploadCloud, X } from 'lucide-react'
import { useDaybook } from '../hooks/useDaybook'
import { fileToDataUrl } from '../utils/image'
import { dateKey, formatDate } from '../utils/date'
import { uid } from '../utils/text'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import Lightbox from '../components/Lightbox'

export default function Album() {
  const { albums, photos, saveAlbum, deleteAlbum, savePhoto, deletePhoto, notify } = useDaybook()
  const [filter, setFilter] = useState('all')
  const [lightbox, setLightbox] = useState(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [albumOpen, setAlbumOpen] = useState(false)
  const [editAlbum, setEditAlbum] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [files, setFiles] = useState([])
  const [caption, setCaption] = useState('')
  const [albumId, setAlbumId] = useState('')
  const [photoDate, setPhotoDate] = useState(dateKey())
  const [busy, setBusy] = useState(false)
  const [albumForm, setAlbumForm] = useState({ name: '', description: '', coverPhotoId: '' })

  const visible = useMemo(() => {
    const list = filter === 'all' ? photos : filter === 'unfiled' ? photos.filter((p) => !p.albumId) : photos.filter((p) => p.albumId === filter)
    return [...list].sort((a, b) => b.date.localeCompare(a.date))
  }, [photos, filter])

  const openAlbumModal = (album) => {
    setEditAlbum(album || null)
    setAlbumForm(album ? { name: album.name, description: album.description || '', coverPhotoId: album.coverPhotoId || '' } : { name: '', description: '', coverPhotoId: '' })
    setAlbumOpen(true)
  }

  const submitAlbum = async () => {
    if (!albumForm.name.trim()) return notify('Please give the album a name')
    await saveAlbum({ ...albumForm, id: editAlbum?.id, name: albumForm.name.trim() })
    setAlbumOpen(false); notify(editAlbum ? 'Album updated' : 'Album created')
  }

  const submitPhotos = async () => {
    if (!files.length) return notify('Choose at least one photograph')
    setBusy(true)
    try {
      for (let i = 0; i < files.length; i++) {
        const imageData = await fileToDataUrl(files[i])
        await savePhoto({ albumId: albumId || '', date: photoDate, caption: caption.trim() || (files.length > 1 ? files[i].name.replace(/\.[^.]+$/, '') : caption.trim()) || 'Untitled photograph', imageData })
      }
      setFiles([]); setCaption(''); setUploadOpen(false); setFilter(albumId || 'all')
      notify(`${files.length} photograph${files.length === 1 ? '' : 's'} saved to your album`)
    } catch (e) { notify(e.message) }
    finally { setBusy(false) }
  }

  const setCover = async (photo) => {
    const existing = albums.find((a) => a.id === photo.albumId)
    if (existing) await saveAlbum({ ...existing, coverPhotoId: photo.id })
    else {
      const album = await saveAlbum({ name: 'Unfiled memories', description: '', coverPhotoId: photo.id })
      await savePhoto({ ...photo, albumId: album.id })
    }
    notify('Album cover updated')
  }

  const albumCover = (album) => photos.find((p) => p.id === album.coverPhotoId) || photos.find((p) => p.albumId === album.id)

  return (
    <div className="animate-fade-up">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div><p className="mb-2 text-xs font-semibold uppercase tracking-[.22em] text-accent">Moments, kept</p><h1 className="page-title">Memory Album</h1><p className="subtle mt-2">Photographs live here, privately, on this device.</p></div>
        <div className="flex gap-2">
          <button onClick={() => openAlbumModal()} className="btn-ghost"><Plus size={16} /> New album</button>
          <button onClick={() => { setAlbumId(filter === 'all' || filter === 'unfiled' ? '' : filter); setUploadOpen(true) }} className="btn-primary"><UploadCloud size={17} /> Upload photos</button>
        </div>
      </header>

      {albums.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 font-serif text-xl">Your albums</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album) => {
              const cover = albumCover(album)
              const count = photos.filter((p) => p.albumId === album.id).length
              return (
                <div key={album.id} className="card group overflow-hidden">
                  <button onClick={() => setFilter(album.id)} className="block w-full text-left">
                    <div className="h-32 bg-raised">{cover ? <img src={cover.imageData} alt={album.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-muted"><Images size={26} strokeWidth={1.2} /></div>}</div>
                    <div className="p-4"><p className="font-serif text-lg">{album.name}</p><p className="mt-1 truncate text-xs text-muted">{album.description || `${count} photograph${count === 1 ? '' : 's'}`}</p></div>
                  </button>
                  <div className="flex justify-end gap-1 border-t border-line px-3 py-2">
                    <button onClick={() => openAlbumModal(album)} className="btn-ghost !px-2 !py-1.5" title="Edit album"><Pencil size={14} /></button>
                    <button onClick={() => setConfirm({ type: 'album', item: album })} className="btn-ghost !px-2 !py-1.5 text-red-600" title="Delete album"><Trash2 size={14} /></button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl">{filter === 'all' ? 'All photographs' : filter === 'unfiled' ? 'Unfiled photographs' : albums.find((a) => a.id === filter)?.name || 'Photographs'}</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input !w-auto !py-2 text-xs">
            <option value="all">All photographs</option>
            <option value="unfiled">Unfiled</option>
            {albums.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
        {visible.length ? (
          <div className="columns-2 gap-4 sm:columns-3 lg:columns-4 [&>*]:mb-4">
            {visible.map((photo, i) => (
              <div key={photo.id} className="group relative break-inside-avoid overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
                <button onClick={() => setLightbox(i)} className="block w-full"><img src={photo.imageData} alt={photo.caption} className="w-full object-cover transition duration-500 group-hover:scale-[1.03]" /></button>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-8 text-left text-white opacity-0 transition group-hover:opacity-100">
                  <p className="truncate text-sm font-medium">{photo.caption || 'Untitled'}</p>
                  <p className="text-[11px] text-white/70">{formatDate(photo.date)}</p>
                  <div className="mt-2 flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => setCover(photo)} className="rounded-lg bg-white/20 p-1.5 hover:bg-white/35" title="Set as album cover"><Star size={13} /></button>
                    <button onClick={() => setConfirm({ type: 'photo', item: photo })} className="rounded-lg bg-white/20 p-1.5 hover:bg-red-500/70" title="Delete photograph"><Trash2 size={13} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
            <ImagePlus size={34} strokeWidth={1.2} className="text-accent" />
            <p className="mt-4 font-serif text-xl">No photographs here yet</p>
            <p className="subtle mt-2">Upload images to preserve them in your private album.</p>
            <button onClick={() => { setAlbumId(filter === 'all' || filter === 'unfiled' ? '' : filter); setUploadOpen(true) }} className="btn-primary mt-5"><UploadCloud size={16} /> Upload photographs</button>
          </div>
        )}
      </section>

      {confirm && <ConfirmDialog
        title={confirm.type === 'album' ? 'Delete this album?' : 'Delete this photograph?'}
        message={confirm.type === 'album' ? 'The album will be removed. Its photographs stay in your library as unfiled memories.' : 'This photograph will be permanently removed from this device.'}
        confirmLabel="Delete" onClose={() => setConfirm(null)}
        onConfirm={() => confirm.type === 'album' ? deleteAlbum(confirm.item.id) : deletePhoto(confirm.item.id)}
      />}

      {albumOpen && <Modal title={editAlbum ? 'Edit album' : 'Create an album'} onClose={() => setAlbumOpen(false)}>
        <div className="space-y-4">
          <div><label className="label">Album name</label><input value={albumForm.name} onChange={(e) => setAlbumForm({ ...albumForm, name: e.target.value })} placeholder="e.g. Summer days" className="input" /></div>
          <div><label className="label">Description</label><textarea rows={2} value={albumForm.description} onChange={(e) => setAlbumForm({ ...albumForm, description: e.target.value })} placeholder="A few words about this collection" className="input resize-none" /></div>
          {editAlbum && <div><label className="label">Cover photograph</label><select value={albumForm.coverPhotoId} onChange={(e) => setAlbumForm({ ...albumForm, coverPhotoId: e.target.value })} className="input"><option value="">Automatic</option>{photos.filter((p) => p.albumId === editAlbum.id).map((p) => <option key={p.id} value={p.id}>{p.caption || 'Untitled'}</option>)}</select></div>}
          <div className="flex justify-end gap-2 pt-2"><button onClick={() => setAlbumOpen(false)} className="btn-ghost">Cancel</button><button onClick={submitAlbum} className="btn-primary">Save album</button></div>
        </div>
      </Modal>}

      {uploadOpen && <Modal title="Upload photographs" onClose={() => setUploadOpen(false)}>
        <div className="space-y-4">
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line bg-raised/40 px-4 py-8 text-center transition hover:border-accent/60">
            <ImagePlus size={28} className="text-accent" strokeWidth={1.4} />
            <span className="text-sm font-medium">{files.length ? `${files.length} photograph${files.length === 1 ? '' : 's'} selected` : 'Choose photographs'}</span>
            <span className="text-xs text-muted">JPG, PNG, WebP — images are resized to save space</span>
            <input type="file" accept="image/*" multiple hidden onChange={(e) => setFiles(Array.from(e.target.files))} />
          </label>
          {files.length > 0 && <div className="grid max-h-32 grid-cols-5 gap-2 overflow-y-auto">{files.map((f, i) => <div key={i} className="relative aspect-square overflow-hidden rounded-lg bg-raised"><img src={URL.createObjectURL(f)} alt="" className="h-full w-full object-cover" /><button onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute right-0.5 top-0.5 rounded-full bg-ink/70 p-0.5 text-white"><X size={11} /></button></div>)}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Album</label><select value={albumId} onChange={(e) => setAlbumId(e.target.value)} className="input"><option value="">Unfiled</option>{albums.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
            <div><label className="label">Date</label><input type="date" value={photoDate} onChange={(e) => setPhotoDate(e.target.value)} className="input" /></div>
          </div>
          <div><label className="label">Caption {files.length > 1 && '(used when a single photo is uploaded)'}</label><input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="What does this moment hold?" className="input" /></div>
          <div className="flex justify-end gap-2 pt-2"><button onClick={() => setUploadOpen(false)} className="btn-ghost">Cancel</button><button onClick={submitPhotos} disabled={busy} className="btn-primary">{busy ? 'Saving…' : 'Save photographs'}</button></div>
        </div>
      </Modal>}

      {lightbox !== null && <Lightbox photos={visible} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(null)} />}
    </div>
  )
}
