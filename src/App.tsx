import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import html2canvas from 'html2canvas'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import AuthModal from './components/AuthModal'
import UserMenu from './components/UserMenu'
import { beadCatalog } from './beads'
import Bracelet from './components/Bracelet'
import BeadLibrary from './components/BeadLibrary'
import DesignGallery from './components/DesignGallery'
import ExportPreview from './components/ExportPreview'
import Landing from './pages/Landing'
import {
  createDesign,
  deleteDesign,
  getAllDesigns,
  getDesignByShareToken,
  updateDesign,
} from './lib/designService'
import type { DesignRecord } from './lib/designService'

type DragItem = {
  source: 'library' | 'slot'
  beadId: string
  sourceIndex?: number
}

// ── Wrist size lookup table ───────────────────────────────────
const SLOT_TABLE: Record<number, Record<number, number>> = {
  6:  { 13: 24, 14: 26, 15: 28, 16: 30, 17: 31, 18: 33, 19: 35, 20: 37 },
  8:  { 13: 19, 14: 20, 15: 22, 16: 23, 17: 24, 18: 26, 19: 28, 20: 30 },
  10: { 13: 16, 14: 17, 15: 18, 16: 19, 17: 20, 18: 22, 19: 23, 20: 24 },
}
function getSlotCount(beadMm: number, wristCm: number): number {
  return SLOT_TABLE[beadMm]?.[wristCm] ?? 19
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  )
}

function AppInner() {
  const { user, logout } = useAuth()
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [slots, setSlots] = useState<Array<string | null>>(Array(getSlotCount(10, 16)).fill(null))
  const [activeBeadId, setActiveBeadId] = useState<string | null>(null)
  const [selectedPaletteBeadId, setSelectedPaletteBeadId] = useState<string | null>(null)
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null)
  const [dragOverSlotIndex, setDragOverSlotIndex] = useState<number | null>(null)
  const [draggingBeadId, setDraggingBeadId] = useState<string | null>(null)
  const [draggingItem, setDraggingItem] = useState<DragItem | null>(null)
  const [dragPointer, setDragPointer] = useState<{ x: number; y: number } | null>(null)
  const [selectedDetailBeadId, setSelectedDetailBeadId] = useState<string | null>(null)
  const slotRefs = useRef<Array<HTMLDivElement | null>>([])
  const [searchValue, setSearchValue] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [shareLink, setShareLink] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [view, setView] = useState<'editor' | 'gallery'>('editor')
  const [savedDesigns, setSavedDesigns] = useState<DesignRecord[]>([])
  const editingDesignIdRef = useRef<string | null>(null)
  const editingDesignTitleRef = useRef<string>('Custom Bracelet Design')
  const [showNameModal, setShowNameModal] = useState(false)
  const [nameModalValue, setNameModalValue] = useState('')
  const saveCounterRef = useRef(0)
  const pendingSaveRef = useRef(false)
  const exportRef = useRef<HTMLDivElement>(null)
  const [gallerySearch, setGallerySearch] = useState('')
  const [gallerySort, setGallerySort] = useState<'newest' | 'oldest' | 'price' | 'name'>('newest')
  const [page, setPage] = useState<'landing' | 'editor'>('landing')
  const [wristSize, setWristSize] = useState(16)
  const [beadSizeMm, setBeadSizeMm] = useState(10)
  const [showTrimModal, setShowTrimModal] = useState(false)
  const [pendingWristSize, setPendingWristSize] = useState<number | null>(null)
  const [pendingBeadSize, setPendingBeadSize] = useState<number | null>(null)
  const slotCount = getSlotCount(beadSizeMm, wristSize)

  // ── Drag refs ─────────────────────────────────────────────
  const dragActiveRef = useRef(false)
  const dragDataRef = useRef<DragItem | null>(null)
  const dragPointerRef = useRef<{ x: number; y: number } | null>(null)
  const dragOverRef = useRef<number | null>(null)
  const suppressClickRef = useRef(false)
  const rAfRef = useRef<number | null>(null)

  const placedBeads = useMemo(
    () => slots.filter(Boolean).map((id) => beadCatalog.find((bead) => bead.id === id)!).filter(Boolean),
    [slots],
  )

  const totalPrice = placedBeads.reduce((sum, bead) => sum + bead.price, 0)
  const beadCount = placedBeads.length
  const estimatedLength = `${wristSize} cm`

  const selectedDetailBead = beadCatalog.find((bead) => bead.id === selectedDetailBeadId) ?? null

  // ── Resize slots when wrist/bead size changes ─────────────
  const handleWristSizeChange = (newWrist: number) => {
    const newCount = getSlotCount(beadSizeMm, newWrist)
    if (newCount >= beadCount) {
      setSlots((prev) => [...prev.slice(0, newCount), ...Array(Math.max(0, newCount - prev.length)).fill(null)])
      setWristSize(newWrist)
    } else {
      setPendingWristSize(newWrist)
      setPendingBeadSize(null)
      setShowTrimModal(true)
    }
  }

  const handleBeadSizeChange = (newBead: number) => {
    const newCount = getSlotCount(newBead, wristSize)
    if (newCount >= beadCount) {
      setSlots((prev) => [...prev.slice(0, newCount), ...Array(Math.max(0, newCount - prev.length)).fill(null)])
      setBeadSizeMm(newBead)
    } else {
      setPendingBeadSize(newBead)
      setPendingWristSize(null)
      setShowTrimModal(true)
    }
  }

  const handleTrimConfirm = () => {
    if (pendingWristSize !== null) {
      const newCount = getSlotCount(beadSizeMm, pendingWristSize)
      setSlots((prev) => [...prev.slice(0, newCount), ...Array(Math.max(0, newCount - prev.length)).fill(null)])
      setWristSize(pendingWristSize)
    } else if (pendingBeadSize !== null) {
      const newCount = getSlotCount(pendingBeadSize, wristSize)
      setSlots((prev) => [...prev.slice(0, newCount), ...Array(Math.max(0, newCount - prev.length)).fill(null)])
      setBeadSizeMm(pendingBeadSize)
    }
    setShowTrimModal(false)
    setPendingWristSize(null)
    setPendingBeadSize(null)
  }

  const handleTrimCancel = () => {
    setShowTrimModal(false)
    setPendingWristSize(null)
    setPendingBeadSize(null)
  }

  // ── Pointer drag (unified desktop + mobile) ─────────────
  const dragStartRef = useRef<{ x: number; y: number } | null>(null)

  const findSlotAtPoint = useCallback((x: number, y: number): number => {
    return slotRefs.current.findIndex((slot) => {
      if (!slot) return false
      const rect = slot.getBoundingClientRect()
      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
    })
  }, [])

  const handleDragPointerMove = useCallback(
    (event: PointerEvent) => {
      const { clientX: x, clientY: y } = event
      if (!dragActiveRef.current) {
        const start = dragStartRef.current
        if (!start) return
        if (Math.abs(x - start.x) > 6 || Math.abs(y - start.y) > 6) {
          dragActiveRef.current = true
          const item = dragDataRef.current
          if (item) {
            setDraggingBeadId(item.beadId)
            setDraggingItem(item)
          }
        } else {
          return
        }
      }
      event.preventDefault()
      dragPointerRef.current = { x, y }
      setDragPointer({ x, y })
      const idx = findSlotAtPoint(x, y)
      dragOverRef.current = idx
      setDragOverSlotIndex(idx !== -1 ? idx : null)
    },
    [findSlotAtPoint],
  )

  const handleDragPointerUp = useCallback(() => {
    window.removeEventListener('pointermove', handleDragPointerMove)
    window.removeEventListener('pointerup', handleDragPointerUp)
    if (dragActiveRef.current && dragDataRef.current) {
      const item = dragDataRef.current
      const dropIdx = dragOverRef.current
      if (dropIdx !== null && dropIdx !== -1) {
        setSlots((prev) => {
          const next = [...prev]
          if (item.source === 'slot' && item.sourceIndex !== undefined) {
            next[item.sourceIndex] = null
          }
          next[dropIdx] = item.beadId
          return next
        })
      }
      suppressClickRef.current = true
      setTimeout(() => { suppressClickRef.current = false }, 300)
    }
    dragActiveRef.current = false
    dragDataRef.current = null
    dragPointerRef.current = null
    dragOverRef.current = null
    dragStartRef.current = null
    setDraggingBeadId(null)
    setDraggingItem(null)
    setDragPointer(null)
    setDragOverSlotIndex(null)
  }, [handleDragPointerMove])

  const handleLibraryPointerDown = useCallback((beadId: string, x: number, y: number) => {
    dragStartRef.current = { x, y }
    dragDataRef.current = { source: 'library', beadId }
    dragPointerRef.current = { x, y }
    window.addEventListener('pointermove', handleDragPointerMove)
    window.addEventListener('pointerup', handleDragPointerUp)
  }, [handleDragPointerMove, handleDragPointerUp])

  const handleSlotPointerDown = useCallback((beadId: string, sourceIndex: number, x: number, y: number) => {
    dragStartRef.current = { x, y }
    dragDataRef.current = { source: 'slot', beadId, sourceIndex }
    dragPointerRef.current = { x, y }
    window.addEventListener('pointermove', handleDragPointerMove)
    window.addEventListener('pointerup', handleDragPointerUp)
  }, [handleDragPointerMove, handleDragPointerUp])

  // ── Slot click (palette mode: place selected bead into empty slot) ─
  const handleSlotClick = useCallback(
    (index: number) => {
      if (suppressClickRef.current) {
        suppressClickRef.current = false
        return
      }
      if (selectedPaletteBeadId) {
        setSlots((prev) => {
          const next = [...prev]
          next[index] = selectedPaletteBeadId
          return next
        })
        setSelectedPaletteBeadId(null)
        return
      }
      const beadId = slots[index]
      if (beadId) {
        setSelectedSlotIndex(index)
        setActiveBeadId(beadId)
        setSelectedDetailBeadId(beadId)
      } else {
        setSelectedSlotIndex(null)
        setActiveBeadId(null)
      }
    },
    [selectedPaletteBeadId, slots],
  )

  const handleRemoveFromSlot = useCallback(
    (index: number) => {
      setSlots((prev) => {
        const next = [...prev]
        next[index] = null
        return next
      })
      if (selectedSlotIndex === index) {
        setSelectedSlotIndex(null)
        setActiveBeadId(null)
      }
    },
    [selectedSlotIndex],
  )

  // ── Bead library click → palette mode (tap to place) ──────
  const handleLibraryBeadClick = useCallback((beadId: string, _e?: React.MouseEvent) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    setSelectedPaletteBeadId((current) => (current === beadId ? null : beadId))
    setSelectedDetailBeadId(beadId)
    setSelectedSlotIndex(null)
    setActiveBeadId(beadId)
  }, [])

  // ── Gallery operations ───────────────────────────────────────
  const loadDesigns = useCallback(async () => {
    try {
      const list = await getAllDesigns(user?.id)
      setSavedDesigns(list)
    } catch (error) {
      console.error('Failed to load designs', error)
    }
  }, [user?.id])

  // ── Save design (core) ──────────────────────────────────────
  const performSave = useCallback(async (title: string) => {
    console.log('[saveDesign] Starting save…', { title, userId: user?.id })

    setIsSaving(true)
    setStatusMessage(null)
    setShareLink(null)

    const payload = {
      title,
      beadIds: slots as (string | null)[],
      totalPrice,
      beadCount,
      estimatedLength,
      wristSize,
      beadSizeMm,
      slotCount,
      userId: user?.id,
    }

    try {
      if (editingDesignIdRef.current) {
        await updateDesign(editingDesignIdRef.current, payload, user?.id)
        setStatusMessage('Design updated.')
      } else {
        const design = await createDesign(payload)
        const url = `${window.location.origin}${window.location.pathname}?share=${design.share_token}`
        setShareLink(url)
        setStatusMessage('Design saved.')
        try { await navigator.clipboard.writeText(url) } catch { /* ok */ }
      }
    } catch (err) {
      console.error('[saveDesign] ERROR:', err)
      setStatusMessage("Couldn't save your design. Please try again.")
    } finally {
      setIsSaving(false)
      loadDesigns()
    }
  }, [slots, totalPrice, beadCount, estimatedLength, wristSize, beadSizeMm, slotCount, user, loadDesigns])

  // ── Save button handler (auth-gated) ───────────────────────
  const handleSaveClick = useCallback(() => {
    if (!user) {
      pendingSaveRef.current = true
      setAuthModalOpen(true)
      return
    }
    if (editingDesignIdRef.current) {
      performSave(editingDesignTitleRef.current)
    } else {
      saveCounterRef.current += 1
      setNameModalValue(`Crystal Design #${saveCounterRef.current}`)
      setShowNameModal(true)
    }
  }, [performSave, user])

  // ── Continue save after successful login ───────────────────
  useEffect(() => {
    if (user && pendingSaveRef.current) {
      pendingSaveRef.current = false
      saveCounterRef.current += 1
      setNameModalValue(`Crystal Design #${saveCounterRef.current}`)
      setShowNameModal(true)
    }
  }, [user])

  const handleEditDesign = useCallback(
    (design: DesignRecord) => {
      console.log('[handleEditDesign] Loading design for editing:', design.id)
      console.log('[handleEditDesign] Title:', design.title)
      console.log('[handleEditDesign] beadIds:', design.beadIds)
      console.log('[handleEditDesign] beadCount:', design.beadCount, 'totalPrice:', design.totalPrice)

      editingDesignIdRef.current = design.id
      editingDesignTitleRef.current = design.title

      const wSize = design.wristSize ?? wristSize
      const bSize = design.beadSizeMm ?? beadSizeMm
      const count = design.slotCount ?? getSlotCount(bSize, wSize)
      setWristSize(wSize)
      setBeadSizeMm(bSize)

      const nextSlots: Array<string | null> = Array(count).fill(null)
      ;(design.beadIds ?? []).slice(0, count).forEach((id, idx) => {
        if (id && beadCatalog.find((b) => b.id === id)) nextSlots[idx] = id
      })
      setSlots(nextSlots)
      setStatusMessage(null)
      setShareLink(null)
      setView('editor')
    },
    [wristSize, beadSizeMm],
  )

  const handleShareDesign = useCallback(
    async (design: DesignRecord) => {
      const url = `${window.location.origin}${window.location.pathname}?share=${design.share_token}`
      try {
        await navigator.clipboard.writeText(url)
        setStatusMessage('Share link copied.')
      } catch {
        setStatusMessage(`Share link: ${url}`)
      }
      setTimeout(() => setStatusMessage(null), 3000)
    },
    [],
  )

  // ── Export design as PNG ───────────────────────────────────
  const handleExportDesign = useCallback(async () => {
    if (!exportRef.current) return
    setStatusMessage('Generating image…')
    try {
      const canvas = await html2canvas(exportRef.current, {
        backgroundColor: '#FAF8F4',
        scale: 2,
        useCORS: true,
      })
      const link = document.createElement('a')
      link.download = `${editingDesignTitleRef.current.replace(/\s+/g, '-').toLowerCase()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      setStatusMessage('Image downloaded.')
    } catch (err) {
      console.error('[export] Failed:', err)
      setStatusMessage('Export failed.')
    }
    setTimeout(() => setStatusMessage(null), 3000)
  }, [])

  const handleRenameDesign = useCallback(
    async (id: string, title: string) => {
      try {
        await updateDesign(id, { title }, user?.id)
        setSavedDesigns((prev) => prev.map((d) => (d.id === id ? { ...d, title } : d)))
      } catch (error) {
        console.error('Failed to rename', error)
      }
    },
    [user?.id],
  )

  const handleDuplicateDesign = useCallback(
    async (design: DesignRecord) => {
      try {
        await createDesign({
          title: `${design.title} (Copy)`,
          beadIds: design.beadIds,
          totalPrice: design.totalPrice,
          beadCount: design.beadCount,
          estimatedLength: design.estimatedLength,
          wristSize: design.wristSize,
          beadSizeMm: design.beadSizeMm,
          slotCount: design.slotCount,
          userId: user?.id,
        })
        await loadDesigns()
      } catch (error) {
        console.error('Failed to duplicate', error)
      }
    },
    [loadDesigns, user?.id],
  )

  const handleDeleteDesign = useCallback(
    async (id: string) => {
      try {
        await deleteDesign(id, user?.id)
        setSavedDesigns((prev) => prev.filter((d) => d.id !== id))
      } catch (error) {
        console.error('Failed to delete', error)
      }
    },
    [user?.id],
  )

  // ── Load saved designs on mount ────────────────────────────
  useEffect(() => {
    loadDesigns()
  }, [loadDesigns])

  // ── Load shared design on mount ────────────────────────────
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const shareToken = params.get('share')
    if (!shareToken) return
    ;(async () => {
      setStatusMessage('Loading shared design…')
      try {
        const design = await getDesignByShareToken(shareToken)
        if (!design) {
          setStatusMessage('Shared design not found.')
          return
        }
        const count = design.slotCount ?? slotCount
        const nextSlots: Array<string | null> = Array(count).fill(null)
        ;(design.beadIds ?? []).slice(0, count).forEach((id, idx) => {
          if (id && beadCatalog.find((b) => b.id === id)) nextSlots[idx] = id
        })
        setSlots(nextSlots)
        setStatusMessage(null)
      } catch (error) {
        console.error(error)
        setStatusMessage('Failed to load shared design.')
      }
    })()
  }, [])

  // ── Render ──────────────────────────────────────────────────
  if (page === 'landing') {
    return (
      <Landing
        onStartDesigning={() => setPage('editor')}
        onMyDesigns={() => { setPage('editor'); setView('gallery') }}
        onSignIn={() => setAuthModalOpen(true)}
      />
    )
  }

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <main className="mx-auto flex max-w-lg flex-col items-center gap-6 px-5 py-8 sm:max-w-2xl sm:gap-8 sm:py-12 lg:max-w-3xl xl:max-w-5xl">
        {view === 'gallery' ? (
          <DesignGallery
            designs={savedDesigns}
            beadCatalog={beadCatalog}
            searchValue={gallerySearch}
            sortBy={gallerySort}
            onSearchChange={setGallerySearch}
            onSortChange={setGallerySort}
            onEdit={handleEditDesign}
            onRename={handleRenameDesign}
            onDuplicate={handleDuplicateDesign}
            onDelete={handleDeleteDesign}
            onShare={handleShareDesign}
            onClose={() => { setView('editor'); setGallerySearch('') }}
          />
        ) : (
          <>
            {/* ── Auth + Header ─────────────────────────── */}
            <div className="flex w-full items-start justify-between">
              <div className="flex-1" />
              {user ? (
                <UserMenu />
              ) : (
                <button onClick={() => setAuthModalOpen(true)}
                  className="rounded-full bg-ink px-5 py-2 text-[13px] font-medium text-white transition hover:bg-ink-hover active:scale-[0.98]">
                  Sign In
                </button>
              )}
            </div>

            {/* ── Header ─────────────────────────────────── */}
            <div className="animate-fade-up text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-warm/70">Crystal Studio</p>
              <h1 className="mt-4 font-heading text-3xl font-semibold leading-tight tracking-tight text-charcoal sm:text-4xl">
                {editingDesignIdRef.current ? 'Edit Your Design' : 'Create Your Bracelet'}
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-warm/70 sm:text-base">
                Craft a bracelet that reflects your story.
              </p>
              {editingDesignIdRef.current && (
                <button
                  type="button"
                  onClick={() => {
                    editingDesignIdRef.current = null
                    editingDesignTitleRef.current = 'Custom Bracelet Design'
                    setSlots(Array(slotCount).fill(null))
                    setStatusMessage(null)
                    setShareLink(null)
                  }}
                  className="mt-2 rounded-full bg-ivory-warm px-4 py-1.5 text-xs font-medium text-warm transition hover:text-charcoal"
                >
                  + New Design
                </button>
              )}
            </div>

            {/* ── Bracelet Settings ──────────────────────── */}
            <div className="flex items-center justify-center gap-4 sm:gap-5">
              <label className="flex items-center gap-2.5">
                <span className="text-[13px] font-medium text-warm">Wrist</span>
                <select
                  value={wristSize}
                  onChange={(e) => handleWristSizeChange(Number(e.target.value))}
                  className="custom h-[42px] w-[100px] rounded-[18px] border border-[#E8E3DA] bg-input-bg pl-4 text-[14px] font-medium text-charcoal outline-none transition duration-250 hover:border-warm/30 focus:border-ink/30"
                >
                  {[13,14,15,16,17,18,19,20].map((s) => (
                    <option key={s} value={s}>{s} cm</option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2.5">
                <span className="text-[13px] font-medium text-warm">Bead</span>
                <select
                  value={beadSizeMm}
                  onChange={(e) => handleBeadSizeChange(Number(e.target.value))}
                  className="custom h-[42px] w-[100px] rounded-[18px] border border-[#E8E3DA] bg-input-bg pl-4 text-[14px] font-medium text-charcoal outline-none transition duration-250 hover:border-warm/30 focus:border-ink/30"
                >
                  {[6,8,10].map((s) => (
                    <option key={s} value={s}>{s} mm</option>
                  ))}
                </select>
              </label>
            </div>

            {/* ── Bracelet (fixed slots) ──────────────────── */}
            <Bracelet
              slotCount={slotCount}
              beadCatalog={beadCatalog}
              slots={slots}
              dragOverSlotIndex={dragOverSlotIndex}
              slotRefs={slotRefs}
              onSlotClick={handleSlotClick}
              onRemove={handleRemoveFromSlot}
              onSlotPointerDown={handleSlotPointerDown}
            />

            {/* ── Stats ──────────────────────────────────── */}
            <div className="flex w-full animate-fade-up items-center justify-center gap-6 text-center text-[13px] text-warm" style={{ animationDelay: '0.1s' }}>
              <span>{wristSize} cm</span>
              <span className="text-[#DDD8CF]">·</span>
              <span>{beadSizeMm} mm</span>
              <span className="text-[#DDD8CF]">·</span>
              <span className="font-medium text-charcoal">{beadCount} / {slotCount} beads</span>
              <span className="text-[#DDD8CF]">·</span>
              <span>{estimatedLength}</span>
              <span className="text-[#DDD8CF]">·</span>
              <span className="font-semibold text-charcoal">${totalPrice.toFixed(2)}</span>
            </div>

            {/* ── Bead catalog ───────────────────────────── */}
            <BeadLibrary
              beadCatalog={beadCatalog}
              searchValue={searchValue}
              activeCategory={activeCategory}
              onSearch={setSearchValue}
              onCategoryChange={setActiveCategory}
              onBeadClick={handleLibraryBeadClick}
              onPointerDown={handleLibraryPointerDown}
            />

            {/* ── Actions ────────────────────────────────── */}
            <div className="flex w-full flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
              <button
                type="button"
                onClick={handleSaveClick}
                disabled={isSaving}
                className="w-full rounded-full bg-ink px-8 py-[17px] text-[15px] font-medium tracking-wide text-white shadow-lift transition-all duration-200 hover:bg-ink-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:min-w-[200px]"
              >
                {isSaving ? 'Saving…' : editingDesignIdRef.current ? 'Update Design' : 'Save Design'}
              </button>
              <button
                type="button"
                onClick={() => setView('gallery')}
                className="w-full rounded-full bg-white px-6 py-[17px] text-[15px] font-medium tracking-wide text-charcoal shadow-card transition-all duration-200 hover:shadow-lift active:scale-[0.98] sm:w-auto"
              >
                My Designs{savedDesigns.length > 0 ? ` (${savedDesigns.length})` : ''}
              </button>
              <button
                type="button"
                onClick={handleExportDesign}
                className="w-full rounded-full bg-white px-6 py-[17px] text-[15px] font-medium tracking-wide text-charcoal shadow-card transition-all duration-200 hover:shadow-lift active:scale-[0.98] sm:w-auto"
              >
                Export
              </button>
            </div>

            {/* ── Status / share link ────────────────────── */}
            {statusMessage && (
              <p className="animate-fade-in rounded-2xl bg-white/60 px-5 py-3 text-center text-sm text-warm">
                {statusMessage}
              </p>
            )}
            {shareLink && (
              <p className="max-w-full animate-fade-in break-all rounded-2xl bg-white/60 px-5 py-3 text-center text-xs text-ink">
                {shareLink}
              </p>
            )}
          </>
        )}
      </main>

      {/* ── Drag preview overlay (floating bead follows cursor) ── */}
      {dragPointer && draggingItem && dragActiveRef.current && (
        <img
          src={beadCatalog.find((bead) => bead.id === draggingItem.beadId)?.imageUrl ?? ''}
          alt=""
          className="pointer-events-none fixed z-50 h-12 w-12 rounded-full object-cover"
          style={{
            left: dragPointer.x,
            top: dragPointer.y,
            transform: 'translate(-50%, -50%) scale(1.05)',
            filter: 'drop-shadow(0 6px 14px rgba(15,23,42,0.25))',
          }}
          draggable={false}
        />
      )}

      {/* ── Hidden export preview (rendered offscreen for html2canvas) */}
      <div className="fixed left-[-9999px] top-0 z-[-1]" aria-hidden="true">
        <ExportPreview
          ref={exportRef}
          designName={editingDesignIdRef.current ? editingDesignTitleRef.current : 'My Bracelet'}
          beadIds={slots}
          beadCatalog={beadCatalog}
          beadCount={beadCount}
          totalPrice={totalPrice}
          estimatedLength={estimatedLength}
        />
      </div>

      {/* ── Bead detail modal ────────────────────────────────── */}
      {selectedDetailBead && (
        <div
          className="fixed inset-0 z-40 flex animate-fade-in items-end justify-center bg-charcoal/15 backdrop-blur-sm sm:items-center"
          onClick={() => setSelectedDetailBeadId(null)}
        >
          <div
            className="w-full max-w-sm animate-scale-in rounded-t-[2.5rem] bg-white px-8 pb-10 pt-8 shadow-lift sm:rounded-[2.5rem]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedDetailBead.imageUrl}
              alt={selectedDetailBead.name}
              className="mx-auto mb-6 h-32 w-32 rounded-full object-cover"
              style={{ filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.15))' }}
            />
            <p className="text-center text-[11px] font-medium uppercase tracking-[0.25em] text-warm">
              {selectedDetailBead.material}
            </p>
            <h2 className="mt-2 text-center font-heading text-2xl font-semibold text-charcoal">
              {selectedDetailBead.name}
            </h2>
            <p className="mt-3 text-center text-[15px] leading-relaxed text-warm">
              {selectedDetailBead.effect}
            </p>
            <div className="mx-auto mt-6 flex items-center justify-center gap-10 border-t border-ivory-warm pt-5">
              <span className="text-sm font-medium text-charcoal">Size {selectedDetailBead.size}</span>
              <span className="text-sm font-semibold text-charcoal">${selectedDetailBead.price}</span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDetailBeadId(null)}
              className="mt-6 w-full rounded-full bg-ivory-warm py-3.5 text-sm font-medium text-charcoal transition hover:bg-ivory-warm/80"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ── Auth modal ──────────────────────────────────── */}
      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      {/* ── Trim modal (resize would lose beads) ─────────── */}
      {showTrimModal && (
        <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-charcoal/15 backdrop-blur-sm">
          <div className="w-full max-w-sm animate-scale-in rounded-[2.5rem] bg-white px-8 pb-8 pt-8 shadow-lift" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-center font-heading text-lg font-semibold text-charcoal">
              This size cannot fit all current beads.
            </h2>
            <p className="mt-2 text-center text-sm text-warm">
              {beadCount} beads placed · new limit would remove the last {Math.max(0, beadCount - (pendingWristSize !== null ? getSlotCount(beadSizeMm, pendingWristSize) : pendingBeadSize !== null ? getSlotCount(pendingBeadSize, wristSize) : beadCount))} beads.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleTrimConfirm}
                className="flex-1 rounded-full bg-ink py-3 text-sm font-medium text-white transition hover:bg-ink-hover active:scale-[0.98]"
              >
                Trim Automatically
              </button>
              <button
                type="button"
                onClick={handleTrimCancel}
                className="flex-1 rounded-full bg-ivory-warm py-3 text-sm font-medium text-charcoal transition hover:bg-ivory-warm/80"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Name modal (new design save) ────────────────────── */}
      {showNameModal && (
        <div
          className="fixed inset-0 z-50 flex animate-fade-in items-end justify-center bg-charcoal/15 backdrop-blur-sm sm:items-center"
          onClick={() => {
            // Save with auto-generated name on backdrop click
            setShowNameModal(false)
            performSave(nameModalValue)
          }}
        >
          <div
            className="w-full max-w-sm animate-scale-in rounded-t-[2.5rem] bg-white px-8 pb-10 pt-8 shadow-lift sm:rounded-[2.5rem]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-center font-heading text-xl font-semibold text-charcoal">
              Name your bracelet
            </h2>
            <input
              type="text"
              value={nameModalValue}
              onChange={(e) => setNameModalValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setShowNameModal(false)
                  performSave(nameModalValue)
                }
              }}
              className="mt-5 w-full rounded-2xl border border-ink/15 bg-ivory-warm/50 px-4 py-3.5 text-center text-[15px] text-charcoal outline-none focus:border-ink/40"
              autoFocus
              onFocus={(e) => e.target.select()}
            />
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowNameModal(false)
                  performSave(nameModalValue)
                }}
                className="flex-1 rounded-full bg-ink py-3 text-sm font-medium text-white transition hover:bg-ink-hover active:scale-[0.98]"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowNameModal(false)
                  performSave(nameModalValue)
                }}
                className="rounded-full bg-ivory-warm px-5 py-3 text-sm font-medium text-charcoal transition hover:bg-ivory-warm/80"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
