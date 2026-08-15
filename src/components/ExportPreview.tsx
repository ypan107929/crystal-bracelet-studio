import { forwardRef } from 'react'
import type { Bead } from '../types'
import MiniBraceletPreview from './MiniBraceletPreview'

type Props = {
  designName: string
  beadIds: (string | null)[]
  beadCatalog: Bead[]
  beadCount: number
  totalPrice: number
  estimatedLength: string
}

const ExportPreview = forwardRef<HTMLDivElement, Props>(
  ({ designName, beadIds, beadCatalog, beadCount, totalPrice, estimatedLength }, ref) => {
    return (
      <div
        ref={ref}
        className="flex flex-col items-center justify-center bg-ivory px-10 py-14"
        style={{ width: 1080, height: 1350 }}
      >
        {/* Bracelet preview — large */}
        <div className="mb-10">
          <MiniBraceletPreview beadIds={beadIds} beadCatalog={beadCatalog} size={520} />
        </div>

        {/* Design name */}
        <h2 className="mb-8 text-center font-heading text-5xl font-semibold tracking-tight text-charcoal">
          {designName}
        </h2>

        {/* Stats row */}
        <div className="flex items-center gap-16 text-center">
          <div>
            <p className="text-2xl font-light uppercase tracking-[0.25em] text-warm">Beads</p>
            <p className="mt-2 text-4xl font-medium text-charcoal">{beadCount}</p>
          </div>
          <div>
            <p className="text-2xl font-light uppercase tracking-[0.25em] text-warm">Length</p>
            <p className="mt-2 text-4xl font-medium text-charcoal">{estimatedLength}</p>
          </div>
          <div>
            <p className="text-2xl font-light uppercase tracking-[0.25em] text-warm">Price</p>
            <p className="mt-2 text-4xl font-medium text-charcoal">${totalPrice.toFixed(2)}</p>
          </div>
        </div>

        {/* Footer brand line */}
        <p className="mt-14 text-2xl font-light tracking-[0.3em] text-warm/50">
          BRACELET STUDIO
        </p>
      </div>
    )
  },
)

ExportPreview.displayName = 'ExportPreview'
export default ExportPreview
