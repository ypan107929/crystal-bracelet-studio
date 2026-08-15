import { useEffect, useMemo, useState } from 'react'
import type { Bead } from '../types'
import BraceletSlot from './BraceletSlot'

type Props = {
  slotCount: number
  beadCatalog: Bead[]
  slots: Array<string | null>
  dragOverSlotIndex: number | null
  slotRefs: React.MutableRefObject<Array<HTMLDivElement | null>>
  onSlotClick: (index: number) => void
  onRemove: (index: number) => void
  onSlotPointerDown: (beadId: string, sourceIndex: number, x: number, y: number) => void
}

const GAP = 3

function resolveBeadSize(): number {
  if (typeof window === 'undefined') return 32
  if (window.matchMedia('(min-width: 1024px)').matches) return 40
  if (window.matchMedia('(min-width: 640px)').matches) return 36
  return 32
}

function circleRadius(beadSize: number, count: number, gap: number): number {
  const chord = beadSize + gap
  return chord / (2 * Math.sin(Math.PI / count))
}

function Bracelet({
  slotCount,
  beadCatalog,
  slots,
  dragOverSlotIndex,
  slotRefs,
  onSlotClick,
  onRemove,
  onSlotPointerDown,
}: Props) {
  const [beadSize, setBeadSize] = useState(32)

  useEffect(() => {
    setBeadSize(resolveBeadSize())
    const mqSm = window.matchMedia('(min-width: 640px)')
    const mqLg = window.matchMedia('(min-width: 1024px)')
    const handler = () => setBeadSize(resolveBeadSize())
    mqSm.addEventListener('change', handler)
    mqLg.addEventListener('change', handler)
    return () => {
      mqSm.removeEventListener('change', handler)
      mqLg.removeEventListener('change', handler)
    }
  }, [])

  const radius = useMemo(() => circleRadius(beadSize, slotCount, GAP), [beadSize, slotCount])
  const containerSize = 2 * radius + beadSize

  return (
    <div className="relative flex flex-shrink-0 items-center justify-center overflow-hidden" style={{ width: containerSize, height: containerSize }}>
      {/* Bracelet string — ultra-thin reference */}
      <div
        className="absolute rounded-full border border-[#DDD8CF]/60"
        style={{ width: 2 * radius, height: 2 * radius }}
      />

      {slots.map((beadId, index) => {
        const angleDeg = (360 / slotCount) * index - 90
        const angleRad = (angleDeg * Math.PI) / 180
        const cx = Math.cos(angleRad) * radius
        const cy = Math.sin(angleRad) * radius
        const bead = beadCatalog.find((item) => item.id === beadId) ?? null

        return (
          <div
            key={index}
            className="absolute flex items-center justify-center"
            style={{
              width: beadSize,
              height: beadSize,
              left: `calc(50% + ${cx}px)`,
              top: `calc(50% + ${cy}px)`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <BraceletSlot
              bead={bead}
              index={index}
              dragOver={dragOverSlotIndex === index}
              onClick={onSlotClick}
              onRemove={onRemove}
              onPointerDown={onSlotPointerDown}
              innerRef={(node) => {
                slotRefs.current[index] = node
              }}
            />
          </div>
        )
      })}
    </div>
  )
}

export default Bracelet
