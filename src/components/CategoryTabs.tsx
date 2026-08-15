type Props = { categories: string[]; activeCategory: string; onChange: (c: string) => void }

export function CategoryTabs({ categories, activeCategory, onChange }: Props) {
  return (
    <div className="flex flex-wrap justify-center gap-1.5">
      {categories.map((cat) => {
        const active = cat === activeCategory
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onChange(cat)}
            className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-250 ${
              active
                ? 'bg-ink text-white shadow-sm'
                : 'bg-card text-warm hover:text-charcoal hover:bg-white'
            }`}
          >
            {cat}
          </button>
        )
      })}
    </div>
  )
}
