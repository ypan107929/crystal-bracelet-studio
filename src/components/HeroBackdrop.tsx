/**
 * Natural stone / limestone environment for the homepage hero.
 * Pure CSS — no external images. Layered warm stone, soft directional
 * sunlight, faint out-of-focus foliage at the edges for shallow depth.
 */
export default function HeroBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Base — warm stone, slightly warmer toward the bottom */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #FBF8F2 0%, #F4EEE3 44%, #EAE1D1 100%)',
        }}
      />

      {/* Stone mottling — a few soft organic patches */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 42% at 18% 14%, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 60%),' +
            'radial-gradient(ellipse 48% 36% at 82% 30%, rgba(196,182,158,0.14) 0%, rgba(196,182,158,0) 60%),' +
            'radial-gradient(ellipse 40% 30% at 30% 78%, rgba(180,166,140,0.12) 0%, rgba(180,166,140,0) 60%),' +
            'radial-gradient(ellipse 36% 28% at 70% 62%, rgba(205,192,168,0.12) 0%, rgba(205,192,168,0) 60%)',
        }}
      />

      {/* Fine stone grain (inline SVG, no external URL) */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Soft directional sunlight from upper-left */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,250,238,0.5) 0%, rgba(255,250,238,0) 45%),' +
            'radial-gradient(ellipse 55% 40% at 22% 6%, rgba(255,252,244,0.55) 0%, rgba(255,252,244,0) 65%)',
        }}
      />

      {/* Out-of-focus foliage — a faint blurred sage hint at the edges */}
      <div
        className="absolute -left-16 -bottom-24 h-[46%] w-[46%] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(150,160,132,0.14) 0%, rgba(150,160,132,0) 70%)', filter: 'blur(40px)' }}
      />
      <div
        className="absolute -right-20 -top-24 h-[50%] w-[50%] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(160,168,142,0.12) 0%, rgba(160,168,142,0) 70%)', filter: 'blur(44px)' }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 70% at 50% 42%, rgba(0,0,0,0) 55%, rgba(108,96,78,0.06) 100%)',
        }}
      />
    </div>
  )
}
