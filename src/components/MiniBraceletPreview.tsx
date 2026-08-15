import type { Bead } from '../types'

type Props = {
  beadIds: (string | null)[]
  beadCatalog: Bead[]
  size?: number
}

function MiniBraceletPreview({ beadIds, beadCatalog, size = 80 }: Props) {
  const totalSlots = beadIds.length
  const count = Math.max(totalSlots, 1)
  const placedCount = beadIds.filter(Boolean).length

  // 复用 Bracelet 的 circleRadius 思路：根据 slot count 反推珠子直径，
  // 使珠子在固定 size 的圆上均匀分布、彼此相邻不重叠（间距 = 珠径 + gap）
  const sin = Math.sin(Math.PI / count)
  const gap = size * 0.012
  const beadD = (size * sin - gap) / (1 + sin)
  const beadR = beadD / 2
  const radius = (size - beadD) / 2
  const center = size / 2

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      {/* Bracelet string — subtle, thin */}
      <div
        className="absolute rounded-full border border-[#D9D3C7]"
        style={{
          width: radius * 2,
          height: radius * 2,
          left: center - radius,
          top: center - radius,
        }}
      />

      {Array.from({ length: totalSlots }).map((_, index) => {
        const angleDeg = (360 / totalSlots) * index - 90
        const angleRad = (angleDeg * Math.PI) / 180
        const cx = center + Math.cos(angleRad) * radius
        const cy = center + Math.sin(angleRad) * radius
        const beadId = beadIds[index]
        const bead = beadId ? beadCatalog.find((b) => b.id === beadId) : null

        if (bead) {
          return (
            <div
              key={index}
              className="absolute"
              style={{
                width: beadR * 2,
                height: beadR * 2,
                left: cx - beadR,
                top: cy - beadR,
                transform: 'translateZ(0)',
              }}
            >
              {/* Real gemstone PNG — no extra highlight overlay */}
              <img
                src={bead.imageUrl}
                alt={bead.name}
                className="h-full w-full rounded-full object-cover"
                style={{
                  filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.16))',
                }}
                draggable={false}
              />
            </div>
          )
        }

        // Show subtle empty dots only when no beads placed
        if (placedCount === 0) {
          return (
            <div
              key={index}
              className="absolute rounded-full bg-[#D4CFC7]/25"
              style={{
                width: beadR * 0.5,
                height: beadR * 0.5,
                left: cx - beadR * 0.25,
                top: cy - beadR * 0.25,
              }}
            />
          )
        }

        return null
      })}
    </div>
  )
}

export default MiniBraceletPreview
