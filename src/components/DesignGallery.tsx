import { useMemo } from 'react'
import type { Bead } from '../types'
import type { DesignRecord } from '../lib/designService'
import DesignCard from './DesignCard'

type Props = {
  designs: DesignRecord[]
  beadCatalog: Bead[]
  searchValue: string
  sortBy: 'newest' | 'oldest' | 'price' | 'name'
  onSearchChange: (v: string) => void
  onSortChange: (v: 'newest' | 'oldest' | 'price' | 'name') => void
  onEdit: (design: DesignRecord) => void
  onRename: (id: string, title: string) => void
  onDuplicate: (design: DesignRecord) => void
  onDelete: (id: string) => void
  onShare: (design: DesignRecord) => void
  onClose: () => void
}

function DesignGallery({
  designs,
  beadCatalog,
  searchValue,
  sortBy,
  onSearchChange,
  onSortChange,
  onEdit,
  onRename,
  onDuplicate,
  onDelete,
  onShare,
  onClose,
}: Props) {
  const filtered = useMemo(() => {
    let list = [...designs]

    // Search filter
    if (searchValue.trim()) {
      const q = searchValue.trim().toLowerCase()
      list = list.filter((d) => d.title.toLowerCase().includes(q))
    }

    // Sort
    switch (sortBy) {
      case 'oldest':
        list.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        break
      case 'price':
        list.sort((a, b) => b.totalPrice - a.totalPrice)
        break
      case 'name':
        list.sort((a, b) => a.title.localeCompare(b.title))
        break
      default: // newest
        list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    }

    return list
  }, [designs, searchValue, sortBy])

  return (
    <div className="w-full animate-fade-up" style={{ animationDelay: '0.05s' }}>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="font-heading text-xs uppercase tracking-[0.3em] text-warm">My Designs</p>
          <p className="mt-1 text-sm text-warm">{filtered.length} {filtered.length === 1 ? 'design' : 'designs'}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-ivory-warm px-5 py-2.5 text-sm font-medium text-charcoal transition hover:bg-ivory-warm/80"
        >
          Back to Editor
        </button>
      </div>

      {/* Search + Sort */}
      <div className="mb-3 flex gap-2">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-warm/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search designs…"
            className="w-full rounded-2xl bg-white py-2.5 pl-9 pr-3 text-[14px] text-charcoal shadow-card outline-none placeholder:text-warm/50"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as any)}
          className="rounded-2xl bg-white px-3 py-2.5 text-[13px] text-charcoal shadow-card outline-none"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="price">Price</option>
          <option value="name">Name</option>
        </select>
      </div>

      {/* Grid / Empty */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-3xl bg-white px-6 py-16 shadow-card">
          <p className="text-center text-sm text-warm">
            {designs.length === 0 ? (
              <>No designs yet.<br />Create your first bracelet and save it here.</>
            ) : (
              'No designs match your search.'
            )}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white shadow-lift transition hover:bg-ink-hover active:scale-[0.98]"
          >
            Start Designing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {filtered.map((design) => (
            <DesignCard
              key={design.id}
              design={design}
              beadCatalog={beadCatalog}
              onEdit={onEdit}
              onRename={onRename}
              onDuplicate={onDuplicate}
              onDelete={onDelete}
              onShare={onShare}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default DesignGallery
