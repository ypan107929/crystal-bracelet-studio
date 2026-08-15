type Props = { value: string; onChange: (v: string) => void }

export default function SearchBar({ value, onChange }: Props) {
  return (
    <div className="mx-auto w-full max-w-[700px]">
      <label className="flex h-[52px] items-center gap-3 rounded-full border border-[#E8E3DA] bg-input-bg px-5 transition duration-250 hover:border-warm/30 focus-within:border-ink/30">
        <svg className="h-4 w-4 text-warm/50 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search crystals..."
          className="w-full bg-transparent text-[14px] font-medium text-charcoal outline-none placeholder:text-warm/40"
        />
      </label>
    </div>
  )
}
