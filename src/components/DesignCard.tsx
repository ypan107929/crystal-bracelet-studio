import { useEffect, useRef, useState } from 'react'
import type { Bead } from '../types'
import type { DesignRecord } from '../lib/designService'
import MiniBraceletPreview from './MiniBraceletPreview'

type Props = {
  design: DesignRecord
  beadCatalog: Bead[]
  onEdit: (design: DesignRecord) => void
  onRename: (id: string, title: string) => void
  onDuplicate: (design: DesignRecord) => void
  onDelete: (id: string) => void
  onShare: (design: DesignRecord) => void
}

function DesignCard({ design, beadCatalog, onEdit, onRename, onDuplicate, onDelete, onShare }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isRenaming, setIsRenaming] = useState(false)
  const [name, setName] = useState(design.title)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
        setDeleteConfirm(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [menuOpen])

  const date = new Date(design.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  const handleRenameSubmit = () => {
    const trimmed = name.trim()
    if (trimmed && trimmed !== design.title) {
      onRename(design.id, trimmed)
    }
    setIsRenaming(false)
    setMenuOpen(false)
  }

  return (
    <div className="animate-fade-in rounded-3xl bg-white p-4 shadow-card transition-shadow duration-200 hover:shadow-lift sm:p-5">
      {/* Header row: ⋯ menu */}
      <div className="relative mb-2 flex justify-end" ref={menuRef}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setMenuOpen(!menuOpen)
            setDeleteConfirm(false)
          }}
          className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-warm/60 transition hover:bg-ivory-warm hover:text-charcoal"
        >
          ⋯
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-8 z-10 w-36 rounded-2xl bg-white py-1 shadow-lift ring-1 ring-black/5 animate-fade-in">
            {!deleteConfirm ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setName(design.title)
                    setIsRenaming(true)
                  }}
                  className="w-full px-4 py-2.5 text-left text-[13px] text-charcoal transition hover:bg-ivory-warm"
                >
                  Rename
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDuplicate(design)
                    setMenuOpen(false)
                  }}
                  className="w-full px-4 py-2.5 text-left text-[13px] text-charcoal transition hover:bg-ivory-warm"
                >
                  Duplicate
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirm(true)}
                  className="w-full px-4 py-2.5 text-left text-[13px] text-red-500 transition hover:bg-red-50"
                >
                  Delete
                </button>
              </>
            ) : (
              <div className="px-3 py-2">
                <p className="mb-2 text-[12px] text-red-500">Delete this design?</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(design.id)
                      setMenuOpen(false)
                      setDeleteConfirm(false)
                    }}
                    className="flex-1 rounded-full bg-red-500 py-1 text-[11px] font-medium text-white transition hover:bg-red-600"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirm(false)}
                    className="flex-1 rounded-full bg-ivory-warm py-1 text-[11px] font-medium text-charcoal transition hover:bg-ivory-warm/80"
                  >
                    No
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Preview */}
      <div className="mb-3 flex justify-center">
        <MiniBraceletPreview beadIds={design.beadIds} beadCatalog={beadCatalog} size={110} />
      </div>

      {/* Name */}
      {isRenaming ? (
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={handleRenameSubmit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleRenameSubmit()
            if (e.key === 'Escape') {
              setName(design.title)
              setIsRenaming(false)
            }
          }}
          className="mb-1.5 w-full rounded-xl border border-ink/20 bg-ivory-warm/50 px-3 py-1.5 text-center text-[13px] font-medium text-charcoal outline-none focus:border-ink/40"
          autoFocus
        />
      ) : (
        <h3 className="mb-1 truncate text-center text-[13px] font-semibold text-charcoal">
          {design.title}
        </h3>
      )}

      {/* Color composition dots */}
      <div className="mb-2 flex items-center justify-center gap-1">
        {[...new Set(design.beadIds.filter(Boolean).map((id) => beadCatalog.find((b) => b.id === id)))]
          .filter(Boolean)
          .slice(0, 5)
          .map((bead) => (
            <span
              key={bead!.id}
              className="inline-block h-2 w-2 rounded-full shadow-sm"
              style={{ background: bead!.dragGradient }}
            />
          ))}
        {design.beadCount > 5 && (
          <span className="text-[10px] text-warm/50">+{design.beadCount - 5}</span>
        )}
      </div>

      {/* Stats */}
      <p className="mb-1 text-center text-[11px] text-warm">
        {design.beadCount} beads · {design.estimatedLength}
      </p>

      {/* Price + Date */}
      <p className="mb-4 text-center text-[11px] text-warm">
        <span className="font-semibold text-charcoal">${design.totalPrice.toFixed(2)}</span>
        <span className="mx-1.5">·</span>
        {date}
      </p>

      {/* Bottom buttons — always visible */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onEdit(design)}
          className="flex-1 rounded-full bg-ink py-2 text-[12px] font-medium text-white transition hover:bg-ink-hover active:scale-[0.98]"
        >
          Continue Editing
        </button>
        <button
          type="button"
          onClick={() => onShare(design)}
          className="rounded-full bg-ivory-warm px-3 py-2 text-[12px] font-medium text-charcoal transition hover:bg-ivory-warm/80 active:scale-[0.98]"
        >
          Share
        </button>
      </div>
    </div>
  )
}

export default DesignCard
