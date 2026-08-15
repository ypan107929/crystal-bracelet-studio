import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

type Props = { open: boolean; onClose: () => void }

export default function AuthModal({ open, onClose }: Props) {
  const { login, signup, loginWithGoogle } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'login') await login(email, password)
      else await signup(email, password)
      onClose()
    } catch (err: any) {
      setError(err?.message ?? 'Authentication failed')
    } finally {
      setBusy(false)
    }
  }

  const handleGoogle = async () => {
    setError('')
    try { await loginWithGoogle() } catch (err: any) { setError(err?.message ?? 'Google login failed') }
  }

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-charcoal/15 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-sm animate-scale-in rounded-[2.5rem] bg-white px-8 pb-10 pt-8 shadow-lift" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-center font-heading text-xl font-semibold text-charcoal">
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </h2>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required
            className="rounded-xl border border-[#E0DBD0] bg-input-bg px-4 py-3 text-sm text-charcoal outline-none focus:border-ink/30" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required minLength={6}
            className="rounded-xl border border-[#E0DBD0] bg-input-bg px-4 py-3 text-sm text-charcoal outline-none focus:border-ink/30" />

          {error && <p className="text-[12px] text-red-500">{error}</p>}

          <button type="submit" disabled={busy}
            className="mt-1 w-full rounded-full bg-ink py-3 text-sm font-medium text-white transition hover:bg-ink-hover active:scale-[0.98] disabled:opacity-50">
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E8E3DA]" />
          <span className="text-[11px] text-warm/50">or</span>
          <div className="h-px flex-1 bg-[#E8E3DA]" />
        </div>

        <button onClick={handleGoogle}
          className="mt-4 w-full rounded-full border border-[#E0DBD0] bg-white py-3 text-sm font-medium text-charcoal transition hover:bg-ivory-warm active:scale-[0.98]">
          Continue with Google
        </button>

        <p className="mt-4 text-center text-[12px] text-warm">
          {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError('') }}
            className="font-medium text-ink underline">
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  )
}
