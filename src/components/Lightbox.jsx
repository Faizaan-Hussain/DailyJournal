import { useEffect } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { formatDate } from '../utils/date'

export default function Lightbox({ photos, index, onClose, onIndex }) {
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && photos.length > 1) onIndex((index + 1) % photos.length)
      if (e.key === 'ArrowLeft' && photos.length > 1) onIndex((index - 1 + photos.length) % photos.length)
    }
    window.addEventListener('keydown', handler)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', handler); document.body.style.overflow = '' }
  }, [index, photos.length, onClose, onIndex])

  const photo = photos[index]
  if (!photo) return null
  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-[#141210]/95 animate-fade-in">
      <div className="flex items-center justify-between px-5 py-4 text-white/80">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">{photo.caption || 'Untitled photograph'}</p>
          <p className="text-xs text-white/50">{formatDate(photo.date)} · {index + 1} of {photos.length}</p>
        </div>
        <button onClick={onClose} className="rounded-full p-2 text-white hover:bg-white/10" aria-label="Close"><X size={22} /></button>
      </div>
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-8">
        <img src={photo.imageData} alt={photo.caption || 'Memory'} className="max-h-full max-w-full rounded-lg object-contain shadow-2xl" />
        {photos.length > 1 && <>
          <button onClick={() => onIndex((index - 1 + photos.length) % photos.length)} className="absolute left-3 rounded-full bg-black/40 p-3 text-white hover:bg-black/70" aria-label="Previous"><ChevronLeft size={24} /></button>
          <button onClick={() => onIndex((index + 1) % photos.length)} className="absolute right-3 rounded-full bg-black/40 p-3 text-white hover:bg-black/70" aria-label="Next"><ChevronRight size={24} /></button>
        </>}
      </div>
    </div>
  )
}
