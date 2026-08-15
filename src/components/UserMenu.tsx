import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'

export default function UserMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open])

  if (!user) return null

  const initial = user.email.charAt(0).toUpperCase()

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-[13px] font-semibold text-white transition hover:bg-ink-hover">
        {initial}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-48 animate-fade-in rounded-2xl bg-white py-1 shadow-lift ring-1 ring-black/5">
          <div className="border-b border-[#E8E3DA] px-4 py-2.5">
            <p className="text-[12px] font-medium text-charcoal truncate">{user.email}</p>
          </div>
          <button onClick={() => { logout(); setOpen(false) }}
            className="w-full px-4 py-2.5 text-left text-[13px] text-warm transition hover:bg-ivory-warm hover:text-charcoal">
            Sign Out
          </button>
        </div>
      )}
    </div>
  )
}
