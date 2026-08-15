import type { Bead } from '../types'

type Props = {
  bead: Bead | null
  index: number
  dragOver: boolean
  onClick: (index: number) => void
  onRemove: (index: number) => void
  onPointerDown: (beadId: string, sourceIndex: number, x: number, y: number) => void
  innerRef: (node: HTMLDivElement | null) => void
}

function BraceletSlot({
  bead,
  index,
  dragOver,
  onClick,
  onRemove,
  onPointerDown,
  innerRef,
}: Props) {
  return (
    <div
      ref={innerRef}
      className="relative flex h-full w-full items-center justify-center"
    >
      {bead ? (
        // Filled slot — real gemstone bead, draggable via pointer
        <div
          onPointerDown={(e) => {
            e.stopPropagation()
            onPointerDown(bead.id, index, e.clientX, e.clientY)
          }}
          onClick={() => onClick(index)}
          className="group relative h-full w-full cursor-grab rounded-full transition-transform duration-200 hover:scale-105 active:cursor-grabbing"
          style={{ touchAction: 'none' }}
        >
          <img
            src={bead.imageUrl}
            alt={bead.name}
            className="pointer-events-none h-full w-full rounded-full object-cover"
            style={{ filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.16))' }}
            draggable={false}
          />
          {/* Remove button (on hover) */}
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onRemove(index) }}
            className="absolute -right-1 -top-1 z-10 hidden h-[16px] w-[16px] items-center justify-center rounded-full bg-white/90 text-[9px] text-warm transition group-hover:flex hover:text-red-500"
          >
            ×
          </button>
        </div>
      ) : (
        // Empty slot — subtle dashed circular outline
        <div
          onClick={() => onClick(index)}
          className={`h-full w-full cursor-pointer rounded-full transition-all duration-200 ${
            dragOver
              ? 'border-[1.5px] border-dashed border-ink/40 bg-ink/5 scale-110'
              : 'border-[1.5px] border-dashed border-[#CFC9BE]/60 bg-transparent'
          }`}
        />
      )}
    </div>
  )
}

export default BraceletSlot
