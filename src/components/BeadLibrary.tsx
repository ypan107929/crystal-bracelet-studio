import { useMemo } from 'react'
import type { Bead } from '../types'
import BeadCard from './BeadCard'
import SearchBar from './SearchBar'
import { CategoryTabs } from './CategoryTabs'

type Props = {
  beadCatalog: Bead[]
  searchValue: string
  activeCategory: string
  onSearch: (value: string) => void
  onCategoryChange: (category: string) => void
  onBeadClick: (beadId: string, e: React.MouseEvent) => void
  onPointerDown: (beadId: string, x: number, y: number) => void
}

const categories = ['All', 'Pink', 'White', 'Purple', 'Blue', 'Green', 'Gold']

function BeadLibrary({
  beadCatalog,
  searchValue,
  activeCategory,
  onSearch,
  onCategoryChange,
  onBeadClick,
  onPointerDown,
}: Props) {
  const filteredBeads = useMemo(() => {
    return beadCatalog.filter((bead) => {
      const categoryMatches = activeCategory === 'All' || bead.category === activeCategory
      const query = searchValue.trim().toLowerCase()
      const searchMatches =
        !query ||
        bead.name.toLowerCase().includes(query) ||
        bead.color.toLowerCase().includes(query) ||
        bead.material.toLowerCase().includes(query)
      return categoryMatches && searchMatches
    })
  }, [beadCatalog, activeCategory, searchValue])

  return (
    <div className="w-full">
      {/* Search + Categories */}
      <div className="mb-3 flex flex-col gap-2">
        <SearchBar value={searchValue} onChange={onSearch} />
        <CategoryTabs categories={categories} activeCategory={activeCategory} onChange={onCategoryChange} />
      </div>

      {/* Bead tray */}
      <div
        className="overflow-x-auto py-1"
        style={{
          WebkitOverflowScrolling: 'touch',
          scrollSnapType: 'x proximity',
          touchAction: 'pan-x',
          scrollBehavior: 'smooth',
        }}
      >
        <div className="flex justify-center gap-3 px-1">
          {filteredBeads.length === 0 && (
            <p className="py-8 text-center text-sm text-warm">No beads match.</p>
          )}
          {filteredBeads.map((bead) => (
            <BeadCard
              key={bead.id}
              bead={bead}
              onClick={onBeadClick}
              onPointerDown={onPointerDown}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default BeadLibrary
