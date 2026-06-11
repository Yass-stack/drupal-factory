import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { Link as RouterLink } from 'react-router-dom'

/* ── Curseur clignotant ───────────────────────────────────────── */
function Caret({ color }) {
  const [vis, setVis] = useState(true)
  useEffect(() => {
    const id = setInterval(() => setVis(v => !v), 530)
    return () => clearInterval(id)
  }, [])
  return (
    <span style={{ color, opacity: vis ? 1 : 0, transition: 'opacity 0.08s', display: 'inline-block', marginLeft: '0.04em' }}>_</span>
  )
}

/* ── Ligne avec reveal mask bas→haut ──────────────────────────── */
function RevealLine({ children, delay = 0, style: s }) {
  return (
    <div style={{ overflow: 'hidden', ...s }}>
      <motion.div
        initial={{ y: '110%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay }}
      >
        {children}
      </motion.div>
    </div>
  )
}

/* ── Composant principal ──────────────────────────────────────── */
export default function HeroV2() {
  /* Orbe ambiant — suit la souris en pixels */
  const rawX = useMotionValue(typeof window !== 'undefined' ? window.innerWidth  / 2 : 400)
  const rawY = useMotionValue(typeof window !== 'undefined' ? window.innerHeight / 2 : 300)
  const orbeX = useSpring(rawX, { stiffness: 26, damping: 20 })
  const orbeY = useSpring(rawY, { stiffness: 26, damping: 20 })

  /* Parallax texte */
  const px1 = useSpring(useMotionValue(0), { stiffness: 50, damping: 22 })
  const px2 = useSpring(useMotionValue(0), { stiffness: 32, damping: 22 })
  const py  = useSpring(useMotionValue(0), { stiffness: 50, damping: 22 })

  useEffect(() => {
    const onMove = (e) => {
      rawX.set(e.clientX)
      rawY.set(e.clientY)
      const dx = (e.clientX / window.innerWidth  - 0.5)
      const dy = (e.clientY / window.innerHeight - 0.5)
      px1.set(dx *  18)
      px2.set(dx * -12)
      py.set(dy  *  10)
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  const accent = 'var(--accent, #7c5cfc)'

  return (
    <section
      id="intro"
      style={{
        position: 'relative',
        minHeight: '100dvh',
        overflow: 'hidden',
        background: 'var(--bg-a)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: 'clamp(1.5rem,5vw,3.5rem)',
        paddingBottom: 'clamp(2.5rem,5vh,4.5rem)',
      }}
    >
      {/* ── Orbe ambiant ──────────────────────────────────────── */}
      <motion.div
        style={{
          position: 'absolute',
          top: 0, left: 0,
          width:  700,
          height: 700,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent}1e 0%, ${accent}0a 45%, transparent 70%)`,
          pointerEvents: 'none',
          zIndex: 0,
          x: orbeX,
          y: orbeY,
          translateX: '-50%',
          translateY: '-50%',
        }}
      />

      {/* ── Badge disponible ──────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 1.6 }}
        style={{
          position: 'absolute', top: 'clamp(1.5rem,3vh,2.5rem)', left: 'clamp(1.5rem,5vw,3.5rem)',
          display: 'flex', alignItems: 'center', gap: '0.5rem', zIndex: 2,
        }}
      >
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 8px #4ade80', display: 'inline-block', animation: 'hp 2.2s ease-in-out infinite' }} />
        <span style={{ fontSize: '0.65rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--muted-a)', fontWeight: 500 }}>
          Disponible
        </span>
      </motion.div>
      <style>{`@keyframes hp { 0%,100%{opacity:1} 50%{opacity:0.35} }`}</style>

      {/* ── Label haut droit ──────────────────────────────────── */}
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.35 }}
        transition={{ delay: 1.7 }}
        style={{
          position: 'absolute', top: 'clamp(1.5rem,3vh,2.5rem)', right: 'clamp(1.5rem,5vw,3.5rem)',
          fontSize: '0.62rem', letterSpacing: '0.3em', color: 'var(--muted-a)', textTransform: 'uppercase', zIndex: 2,
        }}
      >
        Portfolio · 2025
      </motion.span>

      {/* ── Titre ─────────────────────────────────────────────── */}
      <div style={{ marginBottom: 'clamp(1.8rem,3.5vh,3.5rem)', position: 'relative', zIndex: 1 }}>
        {/* Ligne 1 */}
        <motion.div style={{ x: px1, y: py }}>
          <RevealLine delay={0.15}>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(4rem, 12.5vw, 15rem)',
              lineHeight: 0.86,
              fontWeight: 900,
              letterSpacing: '-0.03em',
              textTransform: 'uppercase',
              color: 'var(--txt-a)',
              display: 'block',
            }}>
              Yassine
            </span>
          </RevealLine>
        </motion.div>

        {/* Ligne 2 */}
        <motion.div style={{ x: px2 }}>
          <RevealLine delay={0.25}>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(4rem, 12.5vw, 15rem)',
              lineHeight: 0.86,
              fontWeight: 900,
              letterSpacing: '-0.03em',
              textTransform: 'uppercase',
              color: 'var(--txt-a)',
              display: 'block',
            }}>
              Watar<Caret color={accent} />
            </span>
          </RevealLine>
        </motion.div>
      </div>

      {/* ── Bas ───────────────────────────────────────────────── */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Sous-titre */}
        <RevealLine delay={0.55}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', marginBottom: 'clamp(1.4rem,2.5vh,2.2rem)' }}>
            <div style={{ width: 32, height: 1, background: 'var(--muted-a)', opacity: 0.3, flexShrink: 0 }} />
            <p style={{ fontSize: 'clamp(0.7rem,1vw,0.88rem)', color: 'var(--muted-a)', letterSpacing: '0.08em' }}>
              Freelance · Webmarketing &amp; Design · France
            </p>
          </div>
        </RevealLine>

        {/* CTAs */}
        <RevealLine delay={0.7}>
          <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
            <a
              href="#contact"
              style={{
                display: 'inline-flex', alignItems: 'center',
                padding: '0.82rem 1.75rem',
                borderRadius: '100px',
                background: 'var(--txt-a)',
                color: 'var(--bg-a)',
                fontWeight: 600,
                fontSize: 'clamp(0.76rem,1vw,0.88rem)',
                textDecoration: 'none',
                cursor: 'none',
                transition: 'opacity 0.22s',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.82'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              Travaillons ensemble →
            </a>
            <RouterLink
              to="/projets"
              style={{
                display: 'inline-flex', alignItems: 'center',
                padding: '0.82rem 1.75rem',
                borderRadius: '100px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.13)',
                color: 'var(--txt-a)',
                fontWeight: 600,
                fontSize: 'clamp(0.76rem,1vw,0.88rem)',
                textDecoration: 'none',
                cursor: 'none',
                backdropFilter: 'blur(8px)',
                transition: 'opacity 0.22s',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              Mes projets
            </RouterLink>
          </div>
        </RevealLine>
      </div>

      {/* ── Scroll indicator ──────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.9 }}
        style={{
          position: 'absolute',
          bottom: 'clamp(1.5rem,3vh,2.5rem)',
          right: 'clamp(1.5rem,5vw,3.5rem)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem',
          zIndex: 2,
        }}
      >
        <span style={{ fontSize: '0.55rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--muted-a)', opacity: 0.35, writingMode: 'vertical-rl' }}>Scroll</span>
        <motion.div
          animate={{ scaleY: [1, 1.4, 1], opacity: [0.25, 0.5, 0.25] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ width: 1, height: 36, background: 'var(--muted-a)', transformOrigin: 'top', borderRadius: 1 }}
        />
      </motion.div>
    </section>
  )
}
