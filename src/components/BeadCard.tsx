import type { Bead } from '../types'

type Props = {
  bead: Bead
  onClick: (beadId: string, e: React.MouseEvent) => void
  onPointerDown: (beadId: string, x: number, y: number) => void
}

export default function BeadCard({ bead, onClick, onPointerDown }: Props) {
  return (
    <button
      type="button"
      onClick={(e) => onClick(bead.id, e)}
      className="group flex w-[104px] flex-shrink-0 flex-col items-center rounded-2xl bg-white p-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97]"
    >
      {/* Fixed image area — centered gemstone */}
      <div className="flex h-[52px] w-full items-center justify-center sm:h-[58px]">
        <div
          onPointerDown={(e) => onPointerDown(bead.id, e.clientX, e.clientY)}
          className="h-[52px] w-[52px] rounded-full transition-all duration-200 sm:h-[58px] sm:w-[58px] cursor-grab active:cursor-grabbing group-hover:scale-105"
          style={{ touchAction: 'none' }}
        >
          <img
            src={bead.imageUrl}
            alt={bead.name}
            className="pointer-events-none h-full w-full rounded-full object-cover"
            style={{ filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.14))' }}
            draggable={false}
          />
        </div>
      </div>

      {/* Fixed name area — two lines, centered, clamped */}
      <p className="mt-2 flex h-8 w-full items-center justify-center text-center text-[12px] font-semibold leading-tight text-charcoal line-clamp-2">
        {bead.name}
      </p>

      {/* Fixed metadata area */}
      <p className="flex h-5 w-full items-center justify-center text-center text-[11px] text-warm">
        {bead.size} · ${bead.price}
      </p>
    </button>
  )
}
