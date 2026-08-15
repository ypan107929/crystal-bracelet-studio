import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { beadCatalog } from '../beads'
import MiniBraceletPreview from '../components/MiniBraceletPreview'
import HeroBackdrop from '../components/HeroBackdrop'
import { useAuth } from '../contexts/AuthContext'

type Props = {
  onStartDesigning: () => void
  onMyDesigns: () => void
  onSignIn: () => void
}

const sampleBeads = ['rose-quartz', 'white-moonstone', 'aquamarine', 'moss-chalcedony']

// Complete balanced bracelet — the single hero visual
const showcaseSlots: (string | null)[] = [
  'rose-quartz', 'white-moonstone', 'aquamarine', 'moss-chalcedony',
  'rose-quartz', 'white-moonstone', 'aquamarine', 'moss-chalcedony',
  'rose-quartz', 'white-moonstone', 'aquamarine', 'moss-chalcedony',
  'rose-quartz', 'white-moonstone', 'aquamarine', 'moss-chalcedony',
]

export default function Landing({ onStartDesigning, onMyDesigns, onSignIn }: Props) {
  const { user } = useAuth()
  const [headerScrolled, setHeaderScrolled] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setHeaderScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  const heroScale = useTransform(scrollYProgress, [0, 0.8], [1, 0.95])
  const heroY = useTransform(scrollYProgress, [0, 0.8], [0, 40])

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {/* ── Header ────────────────────────────────────────── */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          headerScrolled ? 'bg-ivory/80 backdrop-blur-xl' : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="font-heading text-[15px] font-semibold tracking-[0.08em] text-charcoal">
            Crystal Studio
          </span>
          <div className="flex items-center gap-6">
            <button onClick={onStartDesigning} className="text-[13px] font-medium text-charcoal transition hover:text-ink">
              Start Designing
            </button>
            <button onClick={onMyDesigns} className="text-[13px] font-medium text-warm transition hover:text-charcoal">
              My Designs
            </button>
            {user ? (
              <button onClick={onMyDesigns} className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[12px] font-semibold text-white">
                {user.email.charAt(0).toUpperCase()}
              </button>
            ) : (
              <button onClick={onSignIn} className="rounded-full bg-ink px-4 py-1.5 text-[12px] font-medium text-white transition hover:bg-ink-hover">
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── Section 1: Hero ────────────────────────────────── */}
      <motion.section
        ref={heroRef}
        style={{ opacity: heroOpacity, scale: heroScale, y: heroY }}
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 pt-20"
      >
        {/* Natural backdrop */}
        <div className="absolute inset-0">
          <HeroBackdrop />
        </div>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="relative text-[11px] font-medium uppercase tracking-[0.45em] text-[#8A8276]"
        >
          Crystal Studio
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: 'easeOut' }}
          className="relative mt-6 max-w-2xl text-center font-heading text-[38px] font-medium leading-[1.1] tracking-tight text-charcoal sm:text-[46px] md:text-[54px]"
        >
          Design something
          <br />
          <span className="text-[#9A938A]">uniquely yours.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
          className="relative mt-5 max-w-md text-center text-[15px] leading-relaxed text-warm sm:text-base"
        >
          Create your own crystal bracelet with natural gemstones.
        </motion.p>

        {/* Complete bracelet — floating + gentle rotation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.3, ease: 'easeOut' }}
          className="relative mt-10"
        >
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <motion.div
              animate={{ rotate: [0, 3, 0, -3, 0] }}
              transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
              style={{ willChange: 'transform' }}
            >
              <div className="relative">
                <MiniBraceletPreview beadIds={showcaseSlots} beadCatalog={beadCatalog} size={280} />
                {/* Contact shadow */}
                <div className="absolute left-1/2 -bottom-5 h-4 w-[70%] -translate-x-1/2 rounded-[50%] bg-[#4a4030]/16 blur-lg" />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease: 'easeOut' }}
          onClick={onStartDesigning}
          className="relative mt-10 rounded-full bg-charcoal px-10 py-4 text-[15px] font-medium tracking-wide text-white shadow-[0_8px_28px_rgba(40,35,28,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink-hover active:translate-y-0 active:scale-[0.98]"
        >
          Start Designing &rarr;
        </motion.button>
      </motion.section>

      {/* ── Section 2: Bead showcase ───────────────────────── */}
      <section className="mx-auto max-w-4xl px-6 py-24 sm:py-32">
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8 }}
          className="text-center font-heading text-[28px] font-medium tracking-tight text-charcoal sm:text-[36px]"
        >
          Every bead tells a story.
        </motion.p>

        <div className="mt-14 grid grid-cols-2 gap-8 sm:grid-cols-4">
          {sampleBeads.map((beadId, i) => {
            const bead = beadCatalog.find((b) => b.id === beadId)!
            return (
              <motion.div
                key={beadId}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, delay: i * 0.12 }}
                className="flex flex-col items-center gap-3"
              >
                <img
                  src={bead.imageUrl}
                  alt={bead.name}
                  className="h-24 w-24 rounded-full object-cover sm:h-28 sm:w-28"
                  style={{ filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.15))' }}
                />
                <p className="text-sm font-semibold text-charcoal">{bead.name}</p>
                <p className="text-center text-[12px] leading-relaxed text-warm">{bead.effect}</p>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* ── Section 3: Auto-composing ──────────────────────── */}
      <section className="mx-auto max-w-4xl px-6 py-24 sm:py-32">
        <div className="flex flex-col items-center gap-12 sm:flex-row sm:gap-16">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8 }}
            className="flex-shrink-0"
          >
            <div
              className="animate-[spin_50s_linear_infinite]"
              style={{ willChange: 'transform' }}
            >
              <MiniBraceletPreview beadIds={showcaseSlots} beadCatalog={beadCatalog} size={220} />
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="text-center sm:text-left"
          >
            <p className="font-heading text-[28px] font-medium leading-tight tracking-tight text-charcoal sm:text-[34px]">
              Crafted by you.
            </p>
            <p className="mt-3 text-[16px] leading-relaxed text-warm">Inspired by nature.</p>
          </motion.div>
        </div>
      </section>

      {/* ── Section 4: Feature cards ───────────────────────── */}
      <section className="mx-auto max-w-4xl px-6 py-24 sm:py-32">
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            { title: 'Natural Gemstones', desc: 'Only premium quality materials, hand-selected for brilliance.' },
            { title: 'Design Freely', desc: 'Drag. Drop. Create. No rules, just your vision.' },
            { title: 'Made For You', desc: 'Every bracelet is one of a kind, crafted to your design.' },
          ].map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
              whileHover={{ y: -4 }}
              className="rounded-3xl bg-white p-8 shadow-card transition-shadow hover:shadow-lift"
            >
              <h3 className="font-heading text-[17px] font-semibold text-charcoal">{card.title}</h3>
              <p className="mt-3 text-[13px] leading-relaxed text-warm">{card.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Section 5: Quote ───────────────────────────────── */}
      <section className="flex min-h-[50vh] items-center justify-center px-6 py-24">
        <motion.p
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="max-w-lg text-center font-heading text-[28px] font-medium leading-snug tracking-tight text-charcoal sm:text-[34px]"
        >
          Thousands of combinations.
          <br />
          <span className="text-[#9A938A]">Only one is yours.</span>
        </motion.p>
      </section>

      {/* ── Section 6: CTA ─────────────────────────────────── */}
      <section className="flex min-h-[60vh] flex-col items-center justify-center gap-7 px-6 pb-28">
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center font-heading text-[28px] font-medium tracking-tight text-charcoal sm:text-[34px]"
        >
          Ready to create your bracelet?
        </motion.p>
        <motion.button
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, delay: 0.15 }}
          onClick={onStartDesigning}
          className="rounded-full bg-charcoal px-11 py-4 text-[16px] font-medium tracking-wide text-white shadow-[0_8px_28px_rgba(40,35,28,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink-hover active:scale-[0.98]"
        >
          Start Your Design
        </motion.button>
      </section>

      {/* ── Footer ──────────────────────────────────────── */}
      <footer className="border-t border-[#E6DECF] px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 text-center">
          <p className="font-heading text-sm font-semibold tracking-wider text-charcoal">Crystal Studio</p>
          <p className="text-[12px] text-warm">Designed with natural gemstones.</p>
          <p className="text-[11px] text-warm/50">&copy; 2026</p>
        </div>
      </footer>
    </div>
  )
}
