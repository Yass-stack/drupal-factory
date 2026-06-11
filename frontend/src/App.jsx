import {
  useEffect, useRef, useState,
  createContext, useContext, useCallback
} from 'react'
import {
  motion, useScroll, useTransform, AnimatePresence,
  useInView, useMotionValue, useSpring
} from 'framer-motion'
import { Routes, Route, useLocation, Link as RouterLink } from 'react-router-dom'
import Lenis from 'lenis'
import HeroV2 from './components/HeroV2'

/* ── Passe à true pour tester le nouveau hero en local ── */
const USE_HERO_V2 = false
import { projects } from './data/projects'
import ProjetsPage     from './pages/Projets'
import ProjetDetailPage from './pages/ProjetDetail'

/* ─── Logo — wordmark "Yw" fill="currentColor" pour adaptation thème ── */
function Logo({ height = 32, style: s }) {
  return (
    <svg height={height} viewBox="0 0 23 15" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: 'auto', display: 'block', ...s }}>
      <path d="M7.15509 10.2151C7.15509 10.3451 6.85009 10.4501 6.24008 10.5301C5.63007 10.6101 5.02006 10.6501 4.41006 10.6501C3.81005 10.6501 3.42004 10.6201 3.24004 10.5601C3.06004 10.4901 2.97004 10.3751 2.97004 10.2151V7.60509C0.990013 3.55504 0 1.35502 0 1.00501C0 0.79501 0.335004 0.575007 1.00501 0.345004C1.67502 0.115001 2.38003 0 3.12004 0C4.07005 0 4.57506 0.280003 4.63506 0.84001L5.04006 4.87506H5.20507L5.49007 0.945012C5.51007 0.665009 5.86507 0.440006 6.55508 0.270003C7.24509 0.0900012 7.9001 0 8.52011 0C9.14012 0 9.57012 0.0900012 9.81012 0.270003C10.0501 0.450006 10.1701 0.640008 10.1701 0.84001C10.1701 1.03001 9.16512 3.28504 7.15509 7.60509V10.2151Z" fill="currentColor"/>
      <path d="M13.6421 15C13.218 15 12.9397 14.9685 12.8071 14.9054C12.6746 14.8423 12.5818 14.7341 12.5288 14.5808L9.59985 6.33285C9.59985 6.16158 9.91351 5.96327 10.5408 5.73791C11.177 5.51256 11.8176 5.39988 12.4625 5.39988C13.2931 5.39988 13.7348 5.6658 13.7879 6.19764L14.2385 10.4839H14.424L14.7951 6.19764C14.8393 5.6658 15.4357 5.39988 16.5843 5.39988C17.0261 5.39988 17.322 5.46298 17.4722 5.58918C17.6224 5.70636 17.7064 5.86411 17.7241 6.06242L18.1614 10.4839H18.347L18.6915 6.19764C18.718 5.93622 19.0184 5.73791 19.5928 5.6027C20.1759 5.46749 20.7502 5.39988 21.3157 5.39988C21.89 5.39988 22.2787 5.48551 22.4819 5.65678C22.694 5.82805 22.8 6.00834 22.8 6.19764L19.9638 14.5808C19.8666 14.8603 19.2128 15 18.0024 15C17.6401 15 17.3971 14.9685 17.2734 14.9054C17.1497 14.8423 17.0658 14.7341 17.0216 14.5808L16.3325 12.2281H16.1734L15.471 14.5808C15.3915 14.8603 14.7818 15 13.6421 15Z" fill="currentColor"/>
      <circle cx="8.69982" cy="9.89968" r="0.900011" fill="currentColor"/>
    </svg>
  )
}

/* ─── Theme ─────────────────────────────────────── */
export const ThemeCtx = createContext({ isDark: true, toggle: () => {} })
const useTheme = () => useContext(ThemeCtx)

/* ─── Breakpoints ───────────────────────────────── */
function useBreakpoint() {
  const [w, setW] = useState(() => window.innerWidth)
  useEffect(() => {
    const fn = () => setW(window.innerWidth)
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return { mobile: w < 768, tablet: w >= 768 && w < 1100, desktop: w >= 1100 }
}

/* ─── Active section (getBoundingClientRect) ────── */
function useActiveSection() {
  const [active, setActive] = useState('intro')
  useEffect(() => {
    const ids = ['intro', 'projects', 'services', 'about', 'playground', 'contact']
    const detect = () => {
      const threshold = window.innerHeight * 0.45
      let cur = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= threshold) cur = id
      }
      setActive(cur)
    }
    window.addEventListener('scroll', detect, { passive: true })
    detect()
    return () => window.removeEventListener('scroll', detect)
  }, [])
  return active
}

/* ─── Mouse parallax ────────────────────────────── */
function useMouseParallax(strength = 0.015) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 60, damping: 20 })
  const sy = useSpring(y, { stiffness: 60, damping: 20 })
  useEffect(() => {
    let rafId = 0
    let pending = null
    const fn = e => { x.set(e.clientX * strength); y.set(e.clientY * strength) }
    const onMove = e => {
      pending = e
      if (rafId) return
      rafId = requestAnimationFrame(() => {
        rafId = 0
        if (pending) fn(pending)
      })
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])
  return { x: sx, y: sy }
}

/* ─── Reveal helpers ────────────────────────────── */
function useReveal(margin = '-40px') {
  const ref = useRef()
  const inView = useInView(ref, { once: true, margin })
  return [ref, inView]
}
function CharReveal({ text, delay = 0, style: s }) {
  const [ref, inView] = useReveal()
  return (
    <span ref={ref} style={{ display: 'block', overflow: 'hidden', ...s }}>
      {text.split('').map((ch, i) => (
        <motion.span key={i}
          initial={{ y: '115%', opacity: 0 }}
          animate={inView ? { y: 0, opacity: 1 } : {}}
          transition={{ duration: 0.5, delay: delay + i * 0.015, ease: [0.22,1,0.36,1] }}
          style={{ display: 'inline-block' }}>
          {ch === ' ' ? ' ' : ch}
        </motion.span>
      ))}
    </span>
  )
}
function SlideReveal({ children, delay = 0, style }) {
  const [ref, inView] = useReveal()
  return (
    <div ref={ref} style={{ overflow: 'hidden', ...style }}>
      <motion.div initial={{ y: '102%' }} animate={inView ? { y: 0 } : {}}
        transition={{ duration: 0.68, delay, ease: [0.22,1,0.36,1] }}>
        {children}
      </motion.div>
    </div>
  )
}
function FadeUp({ children, delay = 0, style }) {
  const [ref, inView] = useReveal()
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22,1,0.36,1] }} style={style}>
      {children}
    </motion.div>
  )
}

/* ─── CountUp — chiffre qui s'incrémente quand visible ─── */
function CountUp({ to, suffix = '', duration = 1.6 }) {
  const ref = useRef()
  const inView = useInView(ref, { once: true, margin: '-15%' })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    const start = performance.now()
    let rafId
    const tick = (now) => {
      const t = Math.min((now - start) / (duration * 1000), 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(eased * to))
      if (t < 1) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [inView, to, duration])

  return <span ref={ref}>{display}{suffix}</span>
}

/* ─── Marquee — ticker horizontal en boucle ─────── */
function Marquee({ bg = 'var(--bg-a)', color = 'var(--muted-a)' }) {
  const items = ['Webflow','SEO','Next.js','UX Design','React','Analytics','Figma','Stratégie','Performance','Conversion','Branding','CMS']
  const all = [...items, ...items]
  return (
    <div style={{ overflow: 'hidden', background: bg, borderTop: '1px solid var(--border-a)', borderBottom: '1px solid var(--border-a)', padding: '0.9rem 0' }}>
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        style={{ display: 'inline-flex', whiteSpace: 'nowrap' }}>
        {all.map((item, i) => (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '1.2rem', padding: '0 1.4rem', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '3.5px', textTransform: 'uppercase', color, opacity: 0.32 }}>
            {item}
            <span style={{ width: 3, height: 3, borderRadius: '50%', background: color, opacity: 0.55, flexShrink: 0 }} />
          </span>
        ))}
      </motion.div>
    </div>
  )
}

/* ─── GlowCard — glow qui suit le curseur ───────── */
function GlowCard({ children, accent = 'rgba(255,255,255,0.15)' }) {
  const ref = useRef()
  const [glow, setGlow] = useState({ x: '50%', y: '50%', on: false })
  const onMove = useCallback(e => {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    setGlow({ x: `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`, y: `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`, on: true })
  }, [])
  const onLeave = useCallback(() => setGlow(g => ({ ...g, on: false })), [])
  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave}
      style={{ position: 'relative', height: '100%' }}>
      <div style={{
        position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none', zIndex: 1,
        background: `radial-gradient(circle at ${glow.x} ${glow.y}, ${accent} 0%, transparent 58%)`,
        opacity: glow.on ? 1 : 0, transition: 'opacity 0.4s ease',
      }} />
      <div style={{ position: 'relative', zIndex: 2, height: '100%' }}>{children}</div>
    </div>
  )
}

/* ─── TiltCard ──────────────────────────────────── */
function TiltCard({ children, style, intensity = 10 }) {
  const ref = useRef()
  const onMove = useCallback(e => {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width  - 0.5
    const y = (e.clientY - r.top)  / r.height - 0.5
    ref.current.style.transform = `perspective(700px) rotateX(${y * -intensity}deg) rotateY(${x * intensity}deg) translateZ(8px)`
  }, [intensity])
  const onLeave = useCallback(() => { if (ref.current) ref.current.style.transform = '' }, [])
  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave}
      style={{ transition: 'transform 0.22s cubic-bezier(0.23,1,0.32,1)', willChange: 'transform', height: '100%', ...style }}>
      {children}
    </div>
  )
}

/* ─── HProjectCard — card image pour le scroll horizontal ─── */
function HProjectCard({ project }) {
  const [hovered, setHovered] = useState(false)

  /* titleOnly — incoming avec titre visible */
  if (project.titleOnly) {
    return (
      <div style={{ width: 'clamp(280px,28vw,400px)', height: '100%', flexShrink: 0, borderRadius: '1.2rem', overflow: 'hidden', position: 'relative', cursor: 'pointer' }}>
        <img src={project.img} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'blur(12px) brightness(0.3) saturate(0.5)', transform: 'scale(1.08)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 100%)' }} />
        <div style={{ position: 'absolute', top: '1.4rem', left: '50%', transform: 'translateX(-50%)' }}>
          <div style={{ fontSize: '0.6rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: `${project.accent}`, background: `${project.accent}20`, border: `1px solid ${project.accent}50`, padding: '0.3rem 0.9rem', borderRadius: '100px', whiteSpace: 'nowrap' }}>Bientôt · {project.year}</div>
        </div>
        <div style={{ position: 'absolute', bottom: '1.8rem', left: '1.8rem', right: '1.8rem' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem,2.2vw,2.2rem)', color: 'white', lineHeight: 1 }}>{project.title}</h3>
        </div>
      </div>
    )
  }

  /* Ghost card — projet confidentiel à venir */
  if (project.ghost) {
    return (
      <div style={{ width: 'clamp(260px,26vw,380px)', height: '100%', flexShrink: 0, borderRadius: '1.2rem', overflow: 'hidden', position: 'relative', cursor: 'pointer' }}>
        <img src={project.img} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'blur(22px) brightness(0.25) saturate(0.4)', transform: 'scale(1.1)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', border: `1.5px solid ${project.accent}60`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: project.accent, opacity: 0.8 }} />
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1rem,1.5vw,1.3rem)', letterSpacing: '5px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', textAlign: 'center' }}>
            Incoming
          </div>
          <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.28)', letterSpacing: '2px' }}>{project.year}</div>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ width: 'clamp(300px,30vw,440px)', height: '100%', flexShrink: 0, borderRadius: '1.2rem', overflow: 'hidden', position: 'relative', cursor: 'pointer' }}>
      {project.noImg ? (
        <div style={{ width: '100%', height: '100%', background: project.gradient, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', border: `1.5px solid ${project.accent}50`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 9, height: 9, borderRadius: '50%', background: project.accent, opacity: 0.7 }} />
          </div>
          <span style={{ fontSize: '0.55rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: `${project.accent}90` }}>Image à venir</span>
        </div>
      ) : (
        <motion.img
          src={project.img} alt={project.title} loading="lazy"
          animate={{ scale: hovered ? 1.07 : 1 }}
          transition={{ duration: 0.75, ease: [0.22,1,0.36,1] }}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: project.incoming ? 'brightness(0.55) saturate(0.7)' : 'none', transition: 'filter 0.4s' }} />
      )}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.12) 55%, transparent 100%)' }} />
      <motion.div
        animate={{ opacity: hovered ? 1 : 0 }} transition={{ duration: 0.4 }}
        style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${project.accent}28, transparent 60%)` }} />

      {project.incoming && !project.ghost && (
        <div style={{ position: 'absolute', top: '1.4rem', left: '50%', transform: 'translateX(-50%)' }}>
          <div style={{ fontSize: '0.58rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.2)', padding: '0.3rem 0.85rem', borderRadius: '100px', backdropFilter: 'blur(6px)', whiteSpace: 'nowrap' }}>Bientôt</div>
        </div>
      )}

      <div style={{ position: 'absolute', top: '1.4rem', left: '1.4rem', fontFamily: 'var(--font-display)', fontSize: '0.72rem', color: 'rgba(255,255,255,0.32)', letterSpacing: '3px' }}>{project.num}</div>
      <div style={{ position: 'absolute', top: '1.4rem', right: '1.4rem', fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255,255,255,0.45)', letterSpacing: '1.5px' }}>{project.year}</div>

      <div style={{ position: 'absolute', bottom: '1.8rem', left: '1.8rem', right: '1.8rem' }}>
        <motion.div animate={{ y: hovered ? 0 : 8, opacity: hovered ? 1 : 0 }} transition={{ duration: 0.32 }}
          style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
          {project.tags.map(t => (
            <span key={t} style={{ background: `${project.accent}28`, color: project.accent, padding: '0.18rem 0.6rem', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 600 }}>{t}</span>
          ))}
        </motion.div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,2.6vw,2.6rem)', color: 'white', lineHeight: 1, marginBottom: '0.25rem' }}>{project.title}</h3>
        <motion.div animate={{ y: hovered ? 0 : 6, opacity: hovered ? 1 : 0 }} transition={{ duration: 0.32, delay: 0.04 }}
          style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <p style={{ fontSize: 'clamp(0.78rem,0.95vw,0.88rem)', color: 'rgba(255,255,255,0.6)', lineHeight: 1.55, flex: 1 }}>{project.desc}</p>
          {project.url && (
            <a href={project.url} target="_blank" rel="noreferrer"
              style={{ flexShrink: 0, fontSize: '0.72rem', fontWeight: 700, color: 'white', textDecoration: 'none', background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)', padding: '0.32rem 0.85rem', borderRadius: '100px', backdropFilter: 'blur(6px)', whiteSpace: 'nowrap', cursor: 'pointer' }}>
              Voir le site ↗
            </a>
          )}
        </motion.div>
      </div>
    </motion.div>
  )
}

/* ─── ServiceCard mobile — scroll reveal ─── */
function ServiceCardMobile({ service, index }) {
  const { num, title, short, desc, tags, accent } = service
  const ref = useRef()
  const inView = useInView(ref, { once: true, margin: '-10%' })

  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.07, ease: [0.22,1,0.36,1] }}
      style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '1.2rem', overflow: 'hidden', position: 'relative' }}>

      {/* Ligne accent animée en haut */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 0.7, delay: index * 0.07 + 0.3, ease: [0.22,1,0.36,1] }}
        style={{ height: '2px', background: accent, transformOrigin: 'left', marginBottom: 0 }} />

      <div style={{ padding: '1.4rem' }}>
        {/* Header : num + badge */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '2.8rem', opacity: 0.07, lineHeight: 1 }}>{num}</span>
          <span style={{ fontSize: '0.6rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: accent, background: `${accent}14`, padding: '0.22rem 0.65rem', borderRadius: '100px' }}>{short}</span>
        </div>

        {/* Titre */}
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', lineHeight: 1.05, whiteSpace: 'pre-line', marginBottom: '0.75rem' }}>{title}</h3>

        {/* Description */}
        <p style={{ fontSize: '0.88rem', lineHeight: 1.75, color: 'var(--muted-a)', marginBottom: '1rem' }}>{desc}</p>

        {/* Tags + CTA */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
            {tags.slice(0, 3).map(t => (
              <span key={t} style={{ background: `${accent}14`, color: accent, padding: '0.18rem 0.55rem', borderRadius: '100px', fontSize: '0.68rem', fontWeight: 600 }}>{t}</span>
            ))}
          </div>
          <a href="#contact" style={{ fontSize: '0.82rem', fontWeight: 700, color: accent, textDecoration: 'none' }}>Démarrer →</a>
        </div>
      </div>
    </motion.div>
  )
}

/* ─── ServiceCard desktop — tilt 3D spring + spotlight + flip ─── */
function ServiceCard({ service, index }) {
  const { mobile, tablet } = useBreakpoint()

  if (mobile || tablet) return <ServiceCardMobile service={service} index={index} />

  const { num, title, short, desc, tags, accent } = service
  const cardRef = useRef()
  const [flipped, setFlipped] = useState(false)
  const [spot, setSpot] = useState({ x: 50, y: 50, on: false })

  const rotX = useMotionValue(0)
  const rotY = useMotionValue(0)
  const sRotX = useSpring(rotX, { stiffness: 220, damping: 20 })
  const sRotY = useSpring(rotY, { stiffness: 220, damping: 20 })

  const onMove = useCallback(e => {
    if (!cardRef.current) return
    const r  = cardRef.current.getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width  - 0.5
    const ny = (e.clientY - r.top)  / r.height - 0.5
    rotX.set(ny * -9)
    rotY.set(nx * 9)
    setSpot({ x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100, on: true })
  }, [rotX, rotY])

  const face = {
    position: 'absolute', inset: 0,
    backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
    borderRadius: '1.4rem', overflow: 'hidden',
    padding: 'clamp(1.4rem,2.2vw,2rem)',
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
  }

  return (
    <FadeUp delay={index * 0.06} style={{ height: '310px' }}>
      <div ref={cardRef} onMouseMove={onMove}
        onMouseEnter={() => { setFlipped(true); setSpot(s => ({ ...s, on: true })) }}
        onMouseLeave={() => { setFlipped(false); setSpot(s => ({ ...s, on: false })); rotX.set(0); rotY.set(0) }}
        style={{ height: '100%', cursor: 'pointer', perspective: '1000px' }}>

        <motion.div style={{ height: '100%', rotateX: sRotX, rotateY: sRotY, transformStyle: 'preserve-3d', WebkitTransformStyle: 'preserve-3d' }}>
          <div style={{ position: 'relative', height: '100%', transformStyle: 'preserve-3d', WebkitTransformStyle: 'preserve-3d', transition: 'transform 0.68s cubic-bezier(0.22,1,0.36,1)', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>

            {/* FRONT */}
            <div style={{ ...face, background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none', zIndex: 1, background: `radial-gradient(200px circle at ${spot.x}% ${spot.y}%, ${accent}36, transparent 65%)`, opacity: spot.on ? 1 : 0, transition: 'opacity 0.45s ease' }} />
              <div style={{ position: 'absolute', top: 0, left: '1.5rem', right: '1.5rem', height: '1.5px', background: accent, borderRadius: '0 0 2px 2px', transform: `scaleX(${spot.on ? 1 : 0})`, transformOrigin: 'left', transition: 'transform 0.5s cubic-bezier(0.22,1,0.36,1)', zIndex: 2 }} />
              <div style={{ position: 'relative', zIndex: 2 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(3rem,4vw,4rem)', opacity: 0.08, lineHeight: 1, display: 'block', marginBottom: '0.25rem' }}>{num}</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.55rem,2.3vw,2.1rem)', lineHeight: 1.05, whiteSpace: 'pre-line' }}>{title}</h3>
              </div>
              <div style={{ position: 'relative', zIndex: 2 }}>
                <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                  {tags.slice(0, 3).map(t => <span key={t} style={{ background: `${accent}14`, color: accent, padding: '0.2rem 0.65rem', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 600 }}>{t}</span>)}
                </div>
                <span style={{ fontSize: '0.6rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted-a)', opacity: spot.on ? 0 : 0.28, transition: 'opacity 0.3s' }}>Hover</span>
              </div>
            </div>

            {/* BACK */}
            <div style={{ ...face, transform: 'rotateY(180deg)', background: `radial-gradient(ellipse at 50% -20%, ${accent}22 0%, var(--card-bg) 58%)`, border: `1px solid ${accent}30` }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none', zIndex: 1, background: `radial-gradient(180px circle at ${100 - spot.x}% ${spot.y}%, ${accent}45, transparent 65%)`, opacity: spot.on ? 1 : 0, transition: 'opacity 0.45s ease' }} />
              <div style={{ position: 'relative', zIndex: 2 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontFamily: 'var(--font-display)', fontSize: '0.68rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: accent, marginBottom: '0.85rem', opacity: 0.9 }}>
                  <span style={{ width: 4, height: 4, borderRadius: '50%', background: accent, flexShrink: 0 }} />{short}
                </span>
                <p style={{ fontSize: 'clamp(0.84rem,1.15vw,0.96rem)', lineHeight: 1.82, color: 'var(--muted-a)' }}>{desc}</p>
              </div>
              <a href="#contact" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: accent, fontWeight: 700, fontSize: '0.88rem', textDecoration: 'none', cursor: 'pointer', background: `${accent}15`, padding: '0.5rem 1.1rem', borderRadius: '100px', border: `1px solid ${accent}28`, position: 'relative', zIndex: 2, alignSelf: 'flex-start' }}>
                Démarrer →
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </FadeUp>
  )
}

/* ─── MagButton ─────────────────────────────────── */
function MagButton({ children, href, to, dark = false, onClick, style: extra }) {
  const ref = useRef()
  const onMove = useCallback(e => {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    ref.current.style.transform = `translate(${(e.clientX-r.left-r.width/2)*0.22}px,${(e.clientY-r.top-r.height/2)*0.22}px)`
  }, [])
  const onLeave = useCallback(e => {
    if (ref.current) ref.current.style.transform = ''
    if (e?.currentTarget) e.currentTarget.style.boxShadow = 'none'
  }, [])
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
    padding: '0.88rem 2rem', borderRadius: '100px',
    background: dark ? 'var(--txt-a)' : 'rgba(255,255,255,0.07)',
    color: dark ? 'var(--bg-a)' : 'var(--txt-a)',
    border: dark ? 'none' : '1px solid rgba(255,255,255,0.16)',
    fontWeight: 600, fontSize: '0.88rem', textDecoration: 'none', cursor: 'pointer',
    transition: 'transform 0.22s cubic-bezier(0.23,1,0.32,1), box-shadow 0.3s',
    backdropFilter: dark ? 'none' : 'blur(8px)',
    ...extra,
  }
  const handlers = {
    ref, onMouseMove: onMove,
    onMouseEnter: e => e.currentTarget.style.boxShadow = dark ? '0 8px 40px rgba(255,255,255,0.2)' : '0 8px 32px rgba(255,255,255,0.07)',
    onMouseLeave: onLeave,
  }
  return to
    ? <RouterLink to={to} style={base} {...handlers}>{children}</RouterLink>
    : href
    ? <a href={href} style={base} {...handlers}>{children}</a>
    : <button onClick={onClick} style={{ ...base, border: 'none' }} {...handlers}>{children}</button>
}

/* ─── Animated Grid Canvas — souris interactive ─── */
function AnimatedGrid() {
  const { isDark } = useTheme()
  const canvasRef  = useRef()
  const rafRef     = useRef()
  const lights     = useRef([])
  const lastTime   = useRef(0)
  const isDarkRef  = useRef(isDark)
  const mouseRef   = useRef({ x: -999, y: -999 })

  useEffect(() => { isDarkRef.current = isDark }, [isDark])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx  = canvas.getContext('2d')
    const GRID = 64
    const DPR  = () => Math.min(window.devicePixelRatio, 2)
    const W    = () => canvas.width  / DPR()
    const H    = () => canvas.height / DPR()

    const resize = () => {
      requestAnimationFrame(() => {
        if (!canvas) return
        const r = canvas.getBoundingClientRect()
        if (!r.width || !r.height) return
        const d = DPR()
        canvas.width  = r.width  * d
        canvas.height = r.height * d
        ctx.setTransform(d, 0, 0, d, 0, 0)
      })
    }

    const onMouse = e => {
      const r = canvas.getBoundingClientRect()
      mouseRef.current = { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const onLeave = () => { mouseRef.current = { x: -999, y: -999 } }

    const spawn = (mx, my) => {
      const w = W(), h = H()
      if (mx && my && Math.random() > 0.5) {
        // Spawn near cursor on a nearby grid line
        const gx = Math.round(mx / GRID) * GRID
        const gy = Math.round(my / GRID) * GRID
        if (Math.random() > 0.5) return { x: gx, y: -10, dx: 0, dy: 4 + Math.random() * 4, a: 0.8 + Math.random() * 0.2 }
        return { x: -10, y: gy, dx: 4 + Math.random() * 4, dy: 0, a: 0.8 + Math.random() * 0.2 }
      }
      const horiz = Math.random() > 0.5
      if (horiz) {
        const y = Math.round(Math.random() * Math.floor(h / GRID)) * GRID
        return { x: -10, y, dx: 3.5 + Math.random() * 3.5, dy: 0, a: 0.7 + Math.random() * 0.3 }
      }
      const x = Math.round(Math.random() * Math.floor(w / GRID)) * GRID
      return { x, y: -10, dx: 0, dy: 3.5 + Math.random() * 3.5, a: 0.7 + Math.random() * 0.3 }
    }

    const tick = t => {
      const dt   = Math.min(t - lastTime.current, 50)
      lastTime.current = t
      const w    = W(), h = H()
      const dark = isDarkRef.current
      const mx   = mouseRef.current.x
      const my   = mouseRef.current.y

      ctx.clearRect(0, 0, w, h)

      /* Grid lines — brillent près du curseur */
      ctx.lineWidth = 1
      for (let x = 0; x <= w; x += GRID) {
        const dist  = Math.abs(x - mx)
        const glow  = mx > 0 ? Math.max(0, 1 - dist / 160) : 0
        const base  = dark ? 0.055 : 0.07
        ctx.strokeStyle = dark
          ? `rgba(255,255,255,${base + glow * 0.22})`
          : `rgba(0,0,0,${base + glow * 0.18})`
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke()
      }
      for (let y = 0; y <= h; y += GRID) {
        const dist  = Math.abs(y - my)
        const glow  = my > 0 ? Math.max(0, 1 - dist / 160) : 0
        const base  = dark ? 0.055 : 0.07
        ctx.strokeStyle = dark
          ? `rgba(255,255,255,${base + glow * 0.22})`
          : `rgba(0,0,0,${base + glow * 0.18})`
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
      }

      /* Glow à l'intersection la plus proche du curseur */
      if (mx > 0 && my > 0) {
        const ix = Math.round(mx / GRID) * GRID
        const iy = Math.round(my / GRID) * GRID
        const d  = Math.hypot(mx - ix, my - iy)
        if (d < 40) {
          const a = (1 - d / 40) * 0.6
          const g = ctx.createRadialGradient(ix, iy, 0, ix, iy, 18)
          g.addColorStop(0,   `rgba(200,180,255,${a})`)
          g.addColorStop(1,   'rgba(249,115,22,0)')
          ctx.fillStyle = g
          ctx.beginPath(); ctx.arc(ix, iy, 18, 0, Math.PI * 2); ctx.fill()
        }
      }

      /* Lumières — attraction vers le curseur */
      lights.current = lights.current.filter(l => {
        if (mx > 0) {
          const dx = mx - l.x, dy = my - l.y
          const d  = Math.hypot(dx, dy)
          if (d < 200 && d > 1) {
            l.dx += (dx / d) * 0.4
            l.dy += (dy / d) * 0.4
            const speed = Math.hypot(l.dx, l.dy)
            if (speed > 8) { l.dx = (l.dx / speed) * 8; l.dy = (l.dy / speed) * 8 }
          }
        }
        l.x += l.dx * dt * 0.075
        l.y += l.dy * dt * 0.075
        if (l.x > w + 20 || l.y > h + 20 || l.x < -20 || l.y < -20) return false

        const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, 26)
        g.addColorStop(0,    `rgba(249,115,22,${l.a})`)
        g.addColorStop(0.45, `rgba(80,55,220,${l.a * 0.45})`)
        g.addColorStop(1,    'rgba(60,30,180,0)')
        ctx.fillStyle = g
        ctx.beginPath(); ctx.arc(l.x, l.y, 26, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = `rgba(220,205,255,${l.a})`
        ctx.beginPath(); ctx.arc(l.x, l.y, 2.5, 0, Math.PI * 2); ctx.fill()
        return true
      })

      const spawnRate = mx > 0 ? 0.045 : 0.022
      if (Math.random() < spawnRate && lights.current.length < 10)
        lights.current.push(spawn(mx > 0 ? mx : null, my > 0 ? my : null))

      rafRef.current = requestAnimationFrame(tick)
    }

    let moveRaf = 0
    let pendingMove = null
    const onMouseThrottled = e => {
      pendingMove = e
      if (moveRaf) return
      moveRaf = requestAnimationFrame(() => {
        moveRaf = 0
        if (pendingMove) onMouse(pendingMove)
      })
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onMouseThrottled, { passive: true })
    window.addEventListener('mouseleave', onLeave)
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseThrottled)
      window.removeEventListener('mouseleave', onLeave)
      cancelAnimationFrame(rafRef.current)
      if (moveRaf) cancelAnimationFrame(moveRaf)
    }
  }, [])

  return (
    <canvas ref={canvasRef}
      style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:0.8, pointerEvents:'none' }} />
  )
}

/* ─── Section 3D Reveal — avec blur ────────────── */
function SectionReveal({ children }) {
  const ref = useRef()
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ['start end', 'start 22%'] })
  const { scrollYProgress: exit  } = useScroll({ target: ref, offset: ['start start', 'end start'] })

  const eScale  = useTransform(enter, [0, 1],    [0.82, 1])
  const eRotX   = useTransform(enter, [0, 1],    [14, 0])
  const eOpacity= useTransform(enter, [0, 0.4],  [0, 1])
  const eY      = useTransform(enter, [0, 1],    [110, 0])
  const eBlur   = useTransform(enter, [0, 0.7],  ['blur(14px)', 'blur(0px)'])

  const xScale  = useTransform(exit,  [0, 0.75], [1, 0.86])
  const xOpacity= useTransform(exit,  [0.35, 1], [1, 0.25])
  const xRadius = useTransform(exit,  [0, 0.5],  [0, 20])

  const scale   = useTransform([eScale, xScale],    ([a,b]) => a * b)
  const opacity = useTransform([eOpacity, xOpacity], ([a,b]) => a * b)

  return (
    <div style={{ perspective: '1400px' }}>
      <motion.div ref={ref} style={{
        scale, opacity, rotateX: eRotX, y: eY,
        filter: eBlur,
        borderRadius: xRadius, overflow: 'hidden',
        transformOrigin: '50% 50%', willChange: 'transform, opacity, filter',
      }}>
        {children}
      </motion.div>
    </div>
  )
}

/* ─── Page intro ────────────────────────────────── */
function PageIntro() {
  return (
    <motion.div
      initial={{ y: '0%' }} animate={{ y: '-100%' }}
      transition={{ duration: 0.95, ease: [0.76,0,0.24,1], delay: 1.5 }}
      style={{ position:'fixed', inset:0, zIndex:99999, background:'#0a0a0a', display:'flex', alignItems:'center', justifyContent:'center', pointerEvents:'none', flexDirection:'column', gap:'1.2rem' }}>
      <motion.div
        initial={{ opacity:0, scale:0.7, y:16 }}
        animate={{ opacity:1, scale:1, y:0 }}
        transition={{ duration:0.6, ease:[0.22,1,0.36,1], delay:0.25 }}
        style={{ color:'white' }}>
        <Logo height={44} />
      </motion.div>
      <motion.div
        initial={{ scaleX:0 }} animate={{ scaleX:1 }}
        transition={{ duration:0.8, delay:0.7, ease:[0.22,1,0.36,1] }}
        style={{ height:'1px', width:'48px', background:'rgba(255,255,255,0.2)', transformOrigin:'left' }} />
    </motion.div>
  )
}

/* ─── Data ──────────────────────────────────────── */
const services = [
  {
    num:'01', title:'Création de\nSites Web',  short:'Web',
    desc:'Sites premium sur Webflow, WordPress ou en développement custom : responsive, animations fluides, CMS, e-commerce. Clé en main, de la maquette à la mise en ligne.',
    tags:['Webflow','WordPress','No-code','CMS'], accent:'#f97316',
  },
  {
    num:'02', title:'Solutions\nSur-mesure',   short:'Sur-mesure',
    desc:'Analyse de votre besoin, choix de la solution adaptée et développement : landing page, application web, refonte ou intégration. Je m\'adapte à votre contexte.',
    tags:['Audit','Conseil','Dev','Intégration'], accent:'#fb923c',
  },
  {
    num:'03', title:'Référencement\nSEO',    short:'SEO',
    desc:'Audit complet, stratégie de mots-clés, optimisation on-page & technique, netlinking et reporting mensuel de vos positions.',
    tags:['Audit','On-page','Off-page','Reporting'], accent:'#22c55e',
  },
  {
    num:'04', title:'UX/UI\nDesign',         short:'Design',
    desc:'Maquettes Figma soignées, design system, prototypes interactifs. Une interface pensée pour convertir et fidéliser.',
    tags:['Figma','Design system','Prototypes','UX'], accent:'#f59e0b',
  },
  {
    num:'05', title:'Refonte &\nMigration',  short:'Refonte',
    desc:'Transformation de votre site existant : migration vers Webflow ou Next.js, amélioration des performances et de l\'expérience utilisateur.',
    tags:['Migration','Performance','Webflow','Next.js'], accent:'#3b82f6',
  },
  {
    num:'06', title:'Stratégie\nDigitale',   short:'Stratégie',
    desc:'Analyse de votre présence en ligne, feuille de route digitale, recommandations actionnables et accompagnement mensuel.',
    tags:['Stratégie','KPIs','Roadmap','Growth'], accent:'#ec4899',
  },
]

/* projects importés depuis src/data/projects.js */

/* ══════════════════════════════════════════════════
   LEFT PANEL
══════════════════════════════════════════════════ */
function LeftPanel({ active }) {
  const { isDark, toggle } = useTheme()
  const mouse = useMouseParallax(0.02)
  const nav = [
    { id:'intro',    n:'00', label:'Accueil' },
    { id:'projects', n:'01', label:'Projets' },
    { id:'services', n:'02', label:'Services' },
    { id:'about',      n:'03', label:'À propos' },
    { id:'playground', n:'04', label:'Playground' },
    { id:'contact',    n:'05', label:'Contact' },
  ]

  return (
    <aside style={{
      position:'fixed', left:0, top:0, bottom:0,
      width:'clamp(260px,32vw,380px)',
      background:'var(--bg-a)',
      borderRight:'1px solid var(--border-a)',
      display:'flex', flexDirection:'column',
      padding:'clamp(1.5rem,3vh,2.8rem) clamp(1.5rem,3vw,2.8rem)',
      zIndex:300, overflow:'hidden',
    }}>
      {/* Blobs with mouse parallax */}
      <div style={{ position:'absolute', inset:0, zIndex:0, pointerEvents:'none', overflow:'hidden' }}>
        <motion.div style={{ x:mouse.x, y:mouse.y }}>
          <motion.div animate={{ x:[0,35,-18,0], y:[0,-28,15,0] }} transition={{ duration:18, repeat:Infinity, ease:'easeInOut' }}
            style={{ position:'absolute', width:'130%', height:'130%', top:'-30%', right:'-30%', borderRadius:'50%', background:'radial-gradient(circle,rgba(249,115,22,0.25) 0%,transparent 70%)', filter:'blur(65px)' }} />
        </motion.div>
        <motion.div style={{ x:useTransform(mouse.x,v=>v*-0.8), y:useTransform(mouse.y,v=>v*-0.8) }}>
          <motion.div animate={{ x:[0,-22,12,0], y:[0,30,-14,0] }} transition={{ duration:24, repeat:Infinity, ease:'easeInOut', delay:-6 }}
            style={{ position:'absolute', width:'90%', height:'90%', bottom:'5%', left:'-15%', borderRadius:'50%', background:'radial-gradient(circle,rgba(20,120,200,0.18) 0%,transparent 70%)', filter:'blur(75px)' }} />
        </motion.div>
        <motion.div animate={{ x:[0,16,-20,0], y:[0,-12,25,0] }} transition={{ duration:15, repeat:Infinity, ease:'easeInOut', delay:-3 }}
          style={{ position:'absolute', width:'70%', height:'70%', bottom:'30%', right:'0%', borderRadius:'50%', background:'radial-gradient(circle,rgba(167,139,250,0.12) 0%,transparent 70%)', filter:'blur(55px)' }} />
      </div>
      <div style={{ position:'absolute', inset:0, zIndex:1, background:isDark?'rgba(17,17,17,0.62)':'rgba(242,240,236,0.48)' }} />

      <div style={{ position:'relative', zIndex:2, display:'flex', flexDirection:'column', height:'100%' }}>

        {/* Logo + toggle */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'clamp(2rem,5vh,3.5rem)' }}>
          <motion.a href="#intro" initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} transition={{ delay:2.1 }}
            style={{ display:'block', cursor: 'pointer', color:'var(--txt-a)' }}>
            <Logo height={30} />
          </motion.a>
          <motion.button initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:2.1 }}
            onClick={toggle} className={`theme-toggle${!isDark?' active':''}`} style={{ cursor: 'pointer' }} />
        </div>

        {/* Nom */}
        <div style={{ fontFamily:'var(--font-display)', lineHeight:0.84, marginBottom:'clamp(1.2rem,2.5vh,1.8rem)' }}>
          <CharReveal text="YASSINE" delay={2.2} style={{ fontSize:'clamp(1.9rem,3.2vw,3.2rem)', color:'var(--txt-a)', letterSpacing:'-1px' }} />
          <CharReveal text="WATAR"   delay={2.3} style={{ fontSize:'clamp(1.9rem,3.2vw,3.2rem)', color:'var(--muted-a)', opacity:0.2, letterSpacing:'-1px' }} />
        </div>

        {/* Tagline */}
        <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:2.6 }}
          style={{ color:'var(--muted-a)', fontSize:'clamp(0.72rem,1.1vw,0.82rem)', lineHeight:1.72, maxWidth:'220px', marginBottom:'clamp(1rem,2vh,1.4rem)', fontWeight:300 }}>
          Freelance webmarketing & design.
        </motion.p>

        {/* Badge dispo */}
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:2.8 }}
          style={{ display:'flex', alignItems:'center', gap:'0.45rem', marginBottom:'auto' }}>
          <span style={{ width:6, height:6, borderRadius:'50%', background:'#22c55e', animation:'pulse 2s infinite', flexShrink:0 }} />
          <span style={{ fontSize:'0.6rem', color:'var(--muted-a)', letterSpacing:'2px', textTransform:'uppercase', fontWeight:700 }}>Disponible</span>
        </motion.div>

        {/* Navigation */}
        <nav style={{ marginBottom:'clamp(1.5rem,3vh,2.2rem)' }}>
          {nav.map((item, i) => {
            const isActive = active === item.id
            return (
              <motion.a key={item.id} href={`#${item.id}`}
                initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }}
                transition={{ delay:2.4 + i*0.06, ease:[0.22,1,0.36,1] }}
                style={{
                  display:'flex', alignItems:'center', gap:'0.8rem',
                  padding:'0.5rem 0', textDecoration:'none', cursor: 'pointer',
                  color: isActive ? 'var(--txt-a)' : 'var(--muted-a)',
                  opacity: isActive ? 1 : 0.65,
                  transition:'color 0.35s, opacity 0.35s',
                }}>
                <span style={{ fontFamily:'var(--font-display)', fontSize:'0.62rem', letterSpacing:'1px', width:'18px', flexShrink:0, opacity:0.45 }}>{item.n}</span>

                {/* Trait animé — plus long si actif */}
                <motion.div
                  animate={{ width: isActive ? 24 : 7, background: isActive ? 'var(--txt-a)' : 'var(--muted-a)' }}
                  transition={{ duration:0.4, ease:[0.22,1,0.36,1] }}
                  style={{ height:'1px', flexShrink:0 }} />

                {/* Texte du lien — surligné si actif */}
                <span style={{
                  fontSize:'clamp(0.72rem,1vw,0.8rem)',
                  fontWeight: isActive ? 700 : 400,
                  background: isActive ? 'var(--nav-pill)' : 'transparent',
                  padding: isActive ? '0.18rem 0.5rem' : '0.18rem 0',
                  borderRadius: '4px',
                  transition:'all 0.35s',
                }}>{item.label}</span>
              </motion.a>
            )
          })}
        </nav>

        {/* Stats */}
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:2.9 }}
          style={{ borderTop:'1px solid var(--border-a)', paddingTop:'1.4rem', display:'flex', gap:'1.4rem', marginBottom:'1.4rem' }}>
          {[['10+','Clients'],['5 ans','Exp.'],['97%','Sat.']].map(([v,l]) => (
            <div key={l}>
              <div style={{ fontFamily:'var(--font-display)', fontSize:'clamp(1.1rem,1.8vw,1.5rem)', color:'var(--txt-a)', lineHeight:1 }}>{v}</div>
              <div style={{ fontSize:'0.56rem', color:'var(--muted-a)', letterSpacing:'2px', textTransform:'uppercase', fontWeight:600, marginTop:'0.18rem', opacity:0.5 }}>{l}</div>
            </div>
          ))}
        </motion.div>

        {/* CTA + socials */}
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:3 }}
          style={{ display:'flex', flexDirection:'column', gap:'0.8rem' }}>
          <a href="#contact" style={{
            display:'flex', alignItems:'center', justifyContent:'center',
            padding:'0.78rem 1.2rem', borderRadius:'100px',
            background:'var(--txt-a)', color:'var(--bg-a)',
            fontWeight:700, fontSize:'0.8rem', textDecoration:'none', cursor: 'pointer',
            transition:'opacity 0.2s',
          }}
            onMouseEnter={e=>e.currentTarget.style.opacity='0.82'}
            onMouseLeave={e=>e.currentTarget.style.opacity='1'}>
            Me contacter →
          </a>
          <div style={{ display:'flex', gap:'1.2rem', justifyContent:'center' }}>
            {[['LinkedIn','https://www.linkedin.com/in/yassine-oitahar/']].map(([s,u]) => (
              <a key={s} href={u} target="_blank" rel="noreferrer"
                style={{ fontSize:'0.68rem', color:'var(--muted-a)', textDecoration:'none', opacity:0.3, transition:'opacity 0.2s', cursor: 'pointer' }}
                onMouseEnter={e=>e.target.style.opacity='0.8'} onMouseLeave={e=>e.target.style.opacity='0.3'}>{s}</a>
            ))}
          </div>
        </motion.div>
      </div>
    </aside>
  )
}

/* ─── Mobile header ─────────────────────────────── */
function MobileHeader() {
  const { isDark, toggle } = useTheme()
  const [open, setOpen] = useState(false)
  const nav = [
    { id:'intro',    label:'Accueil' },
    { id:'projects', label:'Projets' },
    { id:'services', label:'Services' },
    { id:'about',      label:'À propos' },
    { id:'playground', label:'Playground' },
    { id:'contact',    label:'Contact' },
  ]
  return (
    <>
      <header style={{ position:'sticky', top:0, zIndex:400, background: isDark ? 'rgba(17,17,17,0.92)' : 'rgba(242,240,236,0.92)', backdropFilter:'blur(20px)', borderBottom:'1px solid var(--border-a)', display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0.9rem 1.4rem' }}>
        <a href="#intro" style={{ display:'block', cursor:'auto', color:'var(--txt-a)' }}>
          <Logo height={22} />
        </a>
        <div style={{ display:'flex', gap:'0.75rem', alignItems:'center' }}>
          <button onClick={toggle} aria-label="Changer le thème" className={`theme-toggle${!isDark?' active':''}`} style={{ cursor:'auto' }} />
          <button onClick={() => setOpen(o => !o)} aria-label="Menu"
            style={{ background:'none', border:'none', cursor:'auto', padding:'6px', display:'flex', flexDirection:'column', gap:'5px' }}>
            <motion.span animate={{ rotate:open?45:0, y:open?7:0 }} style={{ display:'block', width:'22px', height:'2px', background:'var(--txt-a)', borderRadius:'2px', transformOrigin:'center' }} />
            <motion.span animate={{ opacity:open?0:1 }} style={{ display:'block', width:'22px', height:'2px', background:'var(--txt-a)', borderRadius:'2px' }} />
            <motion.span animate={{ rotate:open?-45:0, y:open?-7:0 }} style={{ display:'block', width:'22px', height:'2px', background:'var(--txt-a)', borderRadius:'2px', transformOrigin:'center' }} />
          </button>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onClick={() => setOpen(false)}
              style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.65)', zIndex:401, backdropFilter:'blur(6px)' }} />
            <motion.nav initial={{ x:'100%' }} animate={{ x:0 }} exit={{ x:'100%' }}
              transition={{ type:'spring', damping:30, stiffness:280 }}
              style={{ position:'fixed', top:0, right:0, bottom:0, width:'min(82vw,300px)', background:'var(--bg-a)', zIndex:402, display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', gap:'0.35rem', padding:'2rem' }}>
              <button onClick={() => setOpen(false)} style={{ position:'absolute', top:'1.2rem', right:'1.2rem', background:'none', border:'none', color:'var(--txt-a)', fontSize:'1.4rem', cursor:'auto', opacity:0.35, lineHeight:1 }}>✕</button>
              {nav.map((item, i) => (
                <motion.a key={item.id} href={`#${item.id}`} onClick={() => setOpen(false)}
                  initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
                  transition={{ delay:0.05+i*0.06, ease:[0.22,1,0.36,1] }}
                  style={{ fontFamily:'var(--font-display)', fontSize:'clamp(2.2rem,8vw,3rem)', color:'var(--txt-a)', textDecoration:'none', lineHeight:1.2, opacity:0.82 }}>
                  {item.label}
                </motion.a>
              ))}
              <div style={{ marginTop:'2rem' }}>
                <a href="https://www.linkedin.com/in/yassine-oitahar/" target="_blank" rel="noreferrer"
                  style={{ fontSize:'0.8rem', color:'var(--muted-a)', textDecoration:'none', opacity:0.45 }}>LinkedIn</a>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

/* ══════════════════════════════════════════════════
   INTRO
══════════════════════════════════════════════════ */
function Intro() {
  const { isDark } = useTheme()
  const { mobile, tablet } = useBreakpoint()
  const ref = useRef()
  const { scrollYProgress } = useScroll({ target:ref, offset:['start start','end start'] })
  const y  = useTransform(scrollYProgress, [0,1], ['0%','18%'])
  const op = useTransform(scrollYProgress, [0,0.55], [1,0])
  const [mouse, setMouse] = useState({ x: -9999, y: -9999 })

  return (
    <section id="intro" ref={ref}
      onMouseMove={e => { const r = e.currentTarget.getBoundingClientRect(); setMouse({ x: e.clientX - r.left, y: e.clientY - r.top }) }}
      onMouseLeave={() => setMouse({ x: -9999, y: -9999 })}
      style={{ minHeight:'100dvh', background:'var(--bg-a)', display:'flex', flexDirection:'column', justifyContent:'flex-end', padding: mobile ? '6rem 1.5rem 3.5rem' : tablet ? '5rem 2rem 3.5rem' : 'clamp(5rem,8vh,7rem) clamp(1.5rem,4vw,3.5rem) clamp(3rem,5vh,4.5rem)', position:'relative', overflow:'hidden' }}>

      {/* Animated grid canvas */}
      <div style={{ position:'absolute', inset:0, zIndex:0 }}><AnimatedGrid /></div>
      {/* Mouse spotlight — concentré et intense */}
      <div style={{ position:'absolute', inset:0, zIndex:1, pointerEvents:'none',
        background:`radial-gradient(380px circle at ${mouse.x}px ${mouse.y}px, rgba(124,92,252,0.28), transparent 70%), radial-gradient(140px circle at ${mouse.x}px ${mouse.y}px, rgba(167,139,250,0.22), transparent 65%), radial-gradient(60px circle at ${mouse.x}px ${mouse.y}px, rgba(200,180,255,0.18), transparent 70%)` }} />
      {/* Orbes flottants réactifs à la souris */}
      {!mobile && [
        { size:200, x:0.18, y:0.14, color:'rgba(124,92,252,0.08)', blur:70 },
        { size:110, x:0.08, y:0.06, color:'rgba(139,92,246,0.10)', blur:38 },
        { size: 65, x:0.04, y:0.03, color:'rgba(200,180,255,0.13)', blur:22 },
      ].map((o, i) => (
        <div key={i} style={{
          position:'absolute', pointerEvents:'none', zIndex:1, borderRadius:'50%',
          width: o.size, height: o.size,
          background: o.color,
          filter: `blur(${o.blur}px)`,
          transform: `translate(calc(${mouse.x === -9999 ? '50vw' : mouse.x + 'px'} - 50% + ${(mouse.x - (typeof window !== 'undefined' ? window.innerWidth/2 : 0)) * o.x}px), calc(${mouse.y === -9999 ? '40vh' : mouse.y + 'px'} - 50% + ${(mouse.y - (typeof window !== 'undefined' ? window.innerHeight/2 : 0)) * o.y}px))`,
          transition: `transform ${0.6 + i * 0.3}s cubic-bezier(0.23,1,0.32,1)`,
        }} />
      ))}
      {/* Watermark */}
      <motion.div initial={{ opacity:0 }} animate={{ opacity:0.03 }} transition={{ delay:2.2, duration:1.2 }}
        style={{ position:'absolute', right:'-2%', bottom:'-8%', fontFamily:'var(--font-display)', fontSize:'clamp(12rem,28vw,22rem)', lineHeight:1, color:'var(--txt-a)', zIndex:0, userSelect:'none', pointerEvents:'none' }}>
        00
      </motion.div>

      <motion.div style={{ y, opacity:op, position:'relative', zIndex:2 }}>
        <motion.div initial={{ opacity:0, x:-12 }} animate={{ opacity:1, x:0 }} transition={{ delay:1.8, ease:[0.22,1,0.36,1] }}
          style={{ display:'inline-flex', alignItems:'center', gap:'0.5rem', marginBottom:mobile?'2rem':'clamp(2rem,4vh,3rem)', fontSize:'0.82rem', fontWeight:700, letterSpacing:'2.5px', textTransform:'uppercase', color:'var(--muted-a)' }}>
          <span style={{ width:6, height:6, borderRadius:'50%', background:'#22c55e', animation:'pulse 2s infinite', flexShrink:0 }} />
          {new Date().getFullYear()} · Webmarketing & Design
        </motion.div>

        <div style={{ fontFamily:'var(--font-display)', lineHeight:0.84, marginBottom:mobile?'clamp(2rem,4vh,3rem)':'clamp(3rem,6vh,5rem)' }}>
          <CharReveal text="FREELANCE" delay={1.9}  style={{ fontSize: mobile ? 'clamp(3.2rem,13vw,5rem)' : tablet ? 'clamp(4rem,8vw,6.5rem)' : 'clamp(4rem,7.5vw,8rem)', color:'var(--txt-a)', letterSpacing:'-2px' }} />
          <CharReveal text="DIGITAL"   delay={2.05} style={{ fontSize: mobile ? 'clamp(3.2rem,13vw,5rem)' : tablet ? 'clamp(4rem,8vw,6.5rem)' : 'clamp(4rem,7.5vw,8rem)', color:'var(--muted-a)', opacity:0.14, letterSpacing:'-2px' }} />
          <CharReveal text="& DESIGN"  delay={2.18} style={{ fontSize: mobile ? 'clamp(3.2rem,13vw,5rem)' : tablet ? 'clamp(4rem,8vw,6.5rem)' : 'clamp(4rem,7.5vw,8rem)', color:'var(--muted-a)', opacity:0.06, letterSpacing:'-2px' }} />
        </div>

        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', flexWrap:'wrap', gap:'1.5rem' }}>
          <div>
            <SlideReveal delay={0.1}>
              <p style={{ color:'var(--muted-a)', fontSize:'clamp(0.82rem,1.2vw,0.95rem)', lineHeight:1.78, maxWidth:'330px', fontWeight:300, marginBottom:'1.6rem' }}>
                Je crée des identités digitales qui marquent — design, stratégie webmarketing et expériences web.
              </p>
            </SlideReveal>
            <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}
              style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap' }}>
              <MagButton href="#contact" dark>Travaillons ensemble →</MagButton>
              <MagButton to="/projets">Tous les projets →</MagButton>
            </motion.div>
          </div>
          {!mobile && (
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.5 }}
              style={{ display:'flex', alignItems:'center', gap:'0.6rem', color:'var(--muted-a)', opacity:0.38 }}>
              <motion.div animate={{ y:[0,9,0] }} transition={{ duration:2.4, repeat:Infinity }}
                style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'0.35rem' }}>
                <div style={{ width:'1px', height:'42px', background:'linear-gradient(to bottom,transparent,currentColor)' }} />
                <span style={{ fontSize:'0.5rem', letterSpacing:'3px', textTransform:'uppercase', writingMode:'vertical-rl' }}>Scroll</span>
              </motion.div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </section>
  )
}

/* ══════════════════════════════════════════════════
   PROJECTS — horizontal scroll pinné + filtre catégories
══════════════════════════════════════════════════ */
const PROJECT_CATEGORIES = ['Tous', 'Webflow', 'SEO', 'Branding', 'Formation', 'Site Web']

/* ── Card mobile — hauteur fixe, sélectionnable ── */
function MobileProjectCard({ project, selected, onSelect }) {
  const { img, title, year, category, accent, ghost, titleOnly } = project
  const CARD_H = 240

  if (ghost) return (
    <div style={{ width: 220, minWidth: 220, height: CARD_H, flexShrink: 0, borderRadius: '1.1rem', overflow: 'hidden', position: 'relative' }}>
      <img src={img} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'blur(14px) brightness(0.18) saturate(0.3)', transform: 'scale(1.1)' }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.65rem' }}>
        <div style={{ width: 26, height: 26, borderRadius: '50%', border: `1.5px solid ${accent}55`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 5, height: 5, borderRadius: '50%', background: accent }} />
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.8rem', letterSpacing: '5px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)' }}>Incoming</span>
      </div>
    </div>
  )

  if (titleOnly) return (
    <div style={{ width: 220, minWidth: 220, height: CARD_H, flexShrink: 0, borderRadius: '1.1rem', overflow: 'hidden', position: 'relative' }}>
      <img src={img} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'blur(10px) brightness(0.2) saturate(0.4)', transform: 'scale(1.08)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(0,0,0,0.65) 0%,transparent 60%)' }} />
      <div style={{ position: 'absolute', top: '0.9rem', left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: '0.55rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: accent, background: `${accent}22`, border: `1px solid ${accent}50`, padding: '0.22rem 0.7rem', borderRadius: '100px' }}>Bientôt · {year}</span>
      </div>
      <div style={{ position: 'absolute', bottom: '1rem', left: '1rem' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'white', lineHeight: 1 }}>{title}</h3>
      </div>
    </div>
  )

  return (
    <motion.div onClick={onSelect} whileTap={{ scale: 0.97 }}
      style={{ width: 220, minWidth: 220, height: CARD_H, flexShrink: 0, borderRadius: '1.1rem', overflow: 'hidden', position: 'relative', cursor: 'pointer',
        outline: selected ? `2px solid ${accent}` : '2px solid transparent',
        outlineOffset: selected ? '3px' : '0px',
        transition: 'outline 0.25s, outline-offset 0.25s',
      }}>
      {project.noImg ? (
        <div style={{ width: '100%', height: '100%', background: project.gradient, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.55rem' }}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', border: `1.5px solid ${project.accent}50`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: project.accent, opacity: 0.7 }} />
          </div>
          <span style={{ fontSize: '0.5rem', fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase', color: `${project.accent}90` }}>Image à venir</span>
        </div>
      ) : (
        <img src={img} alt={title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: selected ? 'brightness(0.5)' : 'brightness(0.75)', transition: 'filter 0.3s' }} />
      )}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(0,0,0,0.88) 0%,transparent 55%)' }} />
      <div style={{ position: 'absolute', top: '0.9rem', right: '0.9rem', fontSize: '0.65rem', fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '1.5px' }}>{year}</div>
      {selected && (
        <div style={{ position: 'absolute', top: '0.9rem', left: '0.9rem', width: 22, height: 22, borderRadius: '50%', background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: 'white', fontWeight: 700 }}>✓</div>
      )}
      <div style={{ position: 'absolute', bottom: '1rem', left: '1rem', right: '1rem' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'white', lineHeight: 1, marginBottom: '0.2rem' }}>{title}</h3>
        <p style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.38)', letterSpacing: '0.5px' }}>{category}</p>
      </div>
    </motion.div>
  )
}

/* ── Section mobile projets ── */
function ProjectsMobile({ filtered, activeCategory, handleCategory }) {
  const trackRef  = useRef()
  const [progress, setProgress]   = useState(0)
  const [selected, setSelected]   = useState(null)

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const fn = () => { const m = el.scrollWidth - el.clientWidth; setProgress(m > 0 ? el.scrollLeft / m : 0) }
    el.addEventListener('scroll', fn, { passive: true })
    return () => el.removeEventListener('scroll', fn)
  }, [filtered])

  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0, behavior: 'instant' })
    setProgress(0); setSelected(null)
  }, [activeCategory])

  const sel = selected !== null ? filtered[selected] : null

  return (
    <section id="projects" style={{ background: 'var(--bg-b)', color: 'var(--txt-b)', paddingTop: '5rem', paddingBottom: '3rem', overflowX: 'hidden' }}>
      <div style={{ padding: '0 1.5rem', marginBottom: '1.4rem' }}>
        <SlideReveal><span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--muted-b)', display: 'block', marginBottom: '0.45rem' }}>01 — Portfolio</span></SlideReveal>
        <SlideReveal delay={0.08}><h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem,9vw,4rem)', letterSpacing: '-1px', lineHeight: 0.9 }}>MES DERNIERS<br/>PROJETS</h2></SlideReveal>
        <SlideReveal delay={0.16}>
          <motion.div initial="rest" whileHover="hover" whileTap={{ scale: 0.97 }} transition={{ duration: 0.22, ease: [0.22,1,0.36,1] }} style={{ display: 'inline-block', marginTop: '1.8rem', marginBottom: '0.6rem' }}>
            <RouterLink to="/projets" style={{ display: 'block', textDecoration: 'none' }}>
              <motion.span
                variants={{
                  rest:  { background: 'transparent', color: '#f97316', y: 0 },
                  hover: { background: '#f97316',     color: '#fff',     y: -1 },
                }}
                transition={{ duration: 0.22, ease: [0.22,1,0.36,1] }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', padding: '0.7rem 1.4rem', fontSize: '0.82rem', fontWeight: 700, border: '1.5px solid #f97316', borderRadius: '100px', letterSpacing: '0.6px', cursor: 'pointer' }}
              >
                Voir tous les projets
                <motion.span variants={{ rest: { x: 0 }, hover: { x: 5 } }} transition={{ duration: 0.22, ease: [0.22,1,0.36,1] }} style={{ display: 'inline-block' }} aria-hidden="true">→</motion.span>
              </motion.span>
            </RouterLink>
          </motion.div>
        </SlideReveal>
      </div>

      {/* Filtres */}
      <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', padding: '0 1.5rem', marginBottom: '1.4rem', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
        {PROJECT_CATEGORIES.map(cat => (
          <button key={cat} onClick={() => handleCategory(cat)}
            style={{ flexShrink: 0, background: activeCategory === cat ? 'var(--txt-b)' : 'transparent', color: activeCategory === cat ? 'var(--bg-b)' : 'var(--muted-b)', border: '1px solid var(--border-b)', padding: '0.3rem 0.85rem', borderRadius: '100px', fontSize: '0.65rem', fontWeight: 600, cursor: 'auto', transition: 'all 0.25s' }}>
            {cat}
          </button>
        ))}
      </div>

      {/* Track horizontal avec peek */}
      <div ref={trackRef} style={{ display: 'flex', overflowX: 'auto', width: '100%', gap: '0.75rem', paddingLeft: '1.5rem', paddingRight: '1.5rem', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch', paddingBottom: '0.25rem' }}>
        {filtered.map((p, i) => (
          <MobileProjectCard key={p.num} project={p} selected={selected === i} onSelect={() => setSelected(selected === i ? null : i)} />
        ))}
      </div>

      {/* Barre de progression */}
      <div style={{ padding: '0.9rem 1.5rem 0' }}>
        <div style={{ position: 'relative', height: '2px', background: 'var(--border-b)', borderRadius: 2 }}>
          <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', background: 'var(--txt-b)', borderRadius: 2, width: `${progress * 100}%`, transition: 'width 0.1s' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
          <span style={{ fontSize: '0.58rem', color: 'var(--muted-b)', opacity: 0.35, letterSpacing: '1.5px' }}>{filtered.length} projets</span>
          <span style={{ fontSize: '0.58rem', color: 'var(--muted-b)', opacity: 0.35, letterSpacing: '2px' }}>Glissez →</span>
        </div>
      </div>

      {/* Panneau d'info — slide depuis le bas quand une card est sélectionnée */}
      <AnimatePresence>
        {sel && !sel.ghost && !sel.titleOnly && (
          <motion.div
            key={sel.num}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.35, ease: [0.22,1,0.36,1] }}
            style={{ margin: '1.2rem 1.5rem 0', background: 'var(--card-bg)', border: `1px solid ${sel.accent}30`, borderRadius: '1.1rem', padding: '1.3rem', position: 'relative' }}>
            {/* Fermer */}
            <button onClick={() => setSelected(null)} style={{ position: 'absolute', top: '0.9rem', right: '0.9rem', background: 'none', border: 'none', color: 'var(--muted-b)', fontSize: '1.1rem', cursor: 'auto', opacity: 0.45, lineHeight: 1, padding: '0.2rem' }}>✕</button>
            {/* Accent line */}
            <div style={{ width: 32, height: 2, background: sel.accent, borderRadius: 1, marginBottom: '0.9rem' }} />
            {/* Catégorie */}
            <span style={{ fontSize: '0.58rem', fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase', color: sel.accent, opacity: 0.85 }}>{sel.category}</span>
            {/* Titre */}
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', lineHeight: 1, marginTop: '0.3rem', marginBottom: '0.7rem', color: 'var(--txt-b)' }}>{sel.title}</h3>
            {/* Tags */}
            <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              {sel.tags.map(t => <span key={t} style={{ background: `${sel.accent}16`, color: sel.accent, padding: '0.14rem 0.5rem', borderRadius: '100px', fontSize: '0.66rem', fontWeight: 600 }}>{t}</span>)}
            </div>
            {/* Description */}
            <p style={{ fontSize: '0.84rem', color: 'var(--muted-b)', lineHeight: 1.68, marginBottom: sel.url ? '1rem' : 0 }}>{sel.desc}</p>
            {/* Lien */}
            {sel.url && (
              <a href={sel.url} target="_blank" rel="noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.82rem', fontWeight: 700, color: sel.accent, background: `${sel.accent}14`, border: `1px solid ${sel.accent}30`, padding: '0.42rem 1.1rem', borderRadius: '100px', textDecoration: 'none' }}>
                Voir le site ↗
              </a>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function Projects() {
  const { mobile } = useBreakpoint()
  const containerRef = useRef()
  const trackRef = useRef()
  const [range, setRange] = useState(0)
  const [activeCategory, setActiveCategory] = useState('Tous')

  const filtered = activeCategory === 'Tous' ? projects : projects.filter(p => p.category === activeCategory)

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -range])
  const progressW = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return
      const tw = trackRef.current.scrollWidth
      const pw = trackRef.current.parentElement?.clientWidth ?? 0
      setRange(Math.max(0, tw - pw))
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (trackRef.current) ro.observe(trackRef.current)
    return () => ro.disconnect()
  }, [mobile, activeCategory])

  const handleCategory = (cat) => {
    setActiveCategory(cat)
    if (containerRef.current) {
      const top = containerRef.current.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top, behavior: 'instant' })
    }
  }

  const pad = 'clamp(1.5rem,4vw,3.5rem)'

  /* ── Mobile — carrousel swipeable ── */
  if (mobile) {
    return <ProjectsMobile filtered={filtered} activeCategory={activeCategory} handleCategory={handleCategory} />
  }

  /* ── Desktop : scroll horizontal pinné ── */
  return (
    <section id="projects" style={{ background: 'var(--bg-b)', color: 'var(--txt-b)' }}>
      <div ref={containerRef} style={{ height: `${Math.max(3, filtered.length) * 32 + 30}vh` }}>
        <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: `clamp(2.5rem,4vh,3.5rem) ${pad} clamp(1rem,2vh,1.6rem)`, flexShrink: 0 }}>
            <div>
              <SlideReveal><span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--muted-b)', display: 'block', marginBottom: '0.45rem' }}>01 — Portfolio</span></SlideReveal>
              <SlideReveal delay={0.08}><h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem,5.5vw,5rem)', letterSpacing: '-1px', lineHeight: 0.9 }}>MES DERNIERS<br/>PROJETS</h2></SlideReveal>
              <SlideReveal delay={0.16}>
                <motion.div initial="rest" whileHover="hover" whileTap={{ scale: 0.97 }} transition={{ duration: 0.22, ease: [0.22,1,0.36,1] }} style={{ display: 'inline-block', marginTop: '1.6rem', marginBottom: '0.4rem' }}>
                  <RouterLink to="/projets" style={{ display: 'block', textDecoration: 'none' }}>
                    <motion.span
                      variants={{
                        rest:  { background: 'transparent', color: '#f97316', y: 0 },
                        hover: { background: '#f97316',     color: '#fff',     y: -1 },
                      }}
                      transition={{ duration: 0.22, ease: [0.22,1,0.36,1] }}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', padding: '0.7rem 1.4rem', fontSize: '0.82rem', fontWeight: 700, border: '1.5px solid #f97316', borderRadius: '100px', letterSpacing: '0.6px', cursor: 'pointer' }}
                    >
                      Voir tous les projets
                      <motion.span variants={{ rest: { x: 0 }, hover: { x: 5 } }} transition={{ duration: 0.22, ease: [0.22,1,0.36,1] }} style={{ display: 'inline-block' }} aria-hidden="true">→</motion.span>
                    </motion.span>
                  </RouterLink>
                </motion.div>
              </SlideReveal>
            </div>
            {/* Filtre catégories */}
            <FadeUp delay={0.1}>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                {PROJECT_CATEGORIES.map(cat => (
                  <button key={cat} onClick={() => handleCategory(cat)}
                    style={{ background: activeCategory === cat ? 'var(--txt-b)' : 'transparent', color: activeCategory === cat ? 'var(--bg-b)' : 'var(--muted-b)', border: `1px solid ${activeCategory === cat ? 'var(--txt-b)' : 'var(--border-b)'}`, padding: '0.35rem 0.85rem', borderRadius: '100px', fontSize: '0.68rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.28s cubic-bezier(0.22,1,0.36,1)', whiteSpace: 'nowrap' }}>
                    {cat}
                    {cat !== 'Tous' && <span style={{ marginLeft: '0.35rem', opacity: 0.45, fontSize: '0.6rem' }}>
                      {projects.filter(p => p.category === cat).length}
                    </span>}
                  </button>
                ))}
              </div>
            </FadeUp>
          </div>

          {/* Track horizontal */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', overflow: 'visible', paddingLeft: pad }}>
            <motion.div ref={trackRef} style={{ display: 'flex', gap: '1.5rem', height: '62vh', maxHeight: 520, x, willChange: 'transform', paddingRight: pad }}>
              <AnimatePresence mode="popLayout">
                {filtered.map(p => (
                  <motion.div key={p.num} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.35, ease: [0.22,1,0.36,1] }} style={{ height: '100%' }}>
                    <HProjectCard project={p} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Footer barre de progression */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: `1rem ${pad}`, flexShrink: 0, borderTop: '1px solid var(--border-b)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ position: 'relative', width: 110, height: 1, background: 'var(--border-b)', borderRadius: 1 }}>
                <motion.div style={{ position: 'absolute', top: 0, left: 0, height: '100%', background: 'var(--txt-b)', width: progressW, borderRadius: 1 }} />
              </div>
              <span style={{ fontSize: '0.6rem', color: 'var(--muted-b)', opacity: 0.38, letterSpacing: '1px' }}>
                {filtered.filter(p => !p.incoming).length} projets · {filtered.filter(p => p.incoming).length} à venir
              </span>
            </div>
            <motion.span animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 2.5, repeat: Infinity }}
              style={{ fontSize: '0.6rem', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--muted-b)', opacity: 0.4 }}>
              Scroll →
            </motion.span>
          </div>

        </div>
      </div>
    </section>
  )
}

/* ══════════════════════════════════════════════════
   SERVICES
══════════════════════════════════════════════════ */
function Services() {
  const { mobile, tablet } = useBreakpoint()
  const cols = mobile ? '1fr' : tablet ? 'repeat(2,1fr)' : 'repeat(3,1fr)'

  return (
    <section id="services" style={{ background: 'var(--bg-a)', color: 'var(--txt-a)', padding: mobile ? '5rem 1.5rem' : 'clamp(5rem,8vh,7rem) clamp(1.5rem,4vw,3.5rem)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: mobile ? '2.5rem' : 'clamp(3rem,5vh,4.5rem)', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <SlideReveal><span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--muted-a)', display: 'block', marginBottom: '0.45rem' }}>02 — Expertise</span></SlideReveal>
          <SlideReveal delay={0.08}><h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem,5.5vw,5rem)', letterSpacing: '-1px', lineHeight: 0.9 }}>MES<br/>PRESTATIONS</h2></SlideReveal>
        </div>
        <FadeUp delay={0.1}>
          <a href="#contact" style={{ color: 'var(--muted-a)', fontSize: '0.82rem', textDecoration: 'none', fontWeight: 500, borderBottom: '1px solid rgba(255,255,255,0.15)', paddingBottom: '2px', cursor: 'pointer' }}>
            Démarrer un projet →
          </a>
        </FadeUp>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: cols, gap: mobile ? '0.75rem' : 'clamp(0.65rem,1vw,1rem)' }}>
        {services.map((s, i) => <ServiceCard key={s.num} service={s} index={i} />)}
      </div>
    </section>
  )
}

/* ── ExpItem — entrée accordion ─────────────────── */
function ExpItem({ item, index }) {
  const [open, setOpen] = useState(index === 0)
  return (
    <FadeUp delay={index * 0.07}>
      <div onClick={() => setOpen(o => !o)} style={{ borderBottom: '1px solid var(--border-b)', cursor: 'pointer', userSelect: 'none' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'clamp(0.9rem,1.6vh,1.3rem) 0', gap: '1rem' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--muted-b)', letterSpacing: '1.5px', opacity: 0.48, display: 'block', marginBottom: '0.2rem' }}>{item.period}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h4 style={{ fontWeight: 700, fontSize: 'clamp(0.95rem,1.4vw,1.1rem)', color: 'var(--txt-b)', lineHeight: 1.2 }}>{item.role}</h4>
              {item.tag && <span style={{ fontSize: '0.58rem', fontWeight: 700, background: '#22c55e18', color: '#22c55e', padding: '0.12rem 0.5rem', borderRadius: '100px', flexShrink: 0 }}>{item.tag}</span>}
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted-b)', opacity: 0.48 }}>{item.company}</span>
          </div>
          <motion.div animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.25, ease: [0.22,1,0.36,1] }}
            style={{ fontSize: '1.4rem', color: 'var(--muted-b)', opacity: 0.35, flexShrink: 0, lineHeight: 1, fontWeight: 300 }}>+</motion.div>
        </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.38, ease: [0.22,1,0.36,1] }} style={{ overflow: 'hidden' }}>
              <p style={{ fontSize: 'clamp(0.84rem,1.15vw,0.95rem)', color: 'var(--muted-b)', lineHeight: 1.75, paddingBottom: '1.1rem', opacity: 0.72 }}>
                {item.desc}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </FadeUp>
  )
}

/* ══════════════════════════════════════════════════
   ABOUT — refonte complète
══════════════════════════════════════════════════ */
function About() {
  const { mobile, tablet } = useBreakpoint()

  const xp = [
    { period: '2026 → Aujourd\'hui', role: 'Chef de projet digital',         company: 'Agence web (Drupal)',  desc: 'Gestion de projets de refonte web pour des clients ETI — cadrage, rédaction des specs fonctionnelles, coordination des équipes dev et suivi des livrables jusqu\'à la mise en production.', tag: 'Actuel' },
    { period: '2024 → 2026',         role: 'Freelance Webmarketing & Design', company: 'Freelance',    desc: 'Accompagnement de marques sur leur stratégie digitale globale : identité visuelle, création de sites, SEO et social media.' },
    { period: 'Sept 2023 → 2024',    role: 'Chargé marketing digital',       company: 'VUF Bikes',    desc: 'Stratégie de contenu, refonte du site, branding et gestion des campagnes paid. Responsable du budget marketing digital.' },
    { period: 'Janv 2021 → 2022',    role: 'Chef projet webmarketing',       company: 'intento',      desc: 'SEO, SEA et marketing B2B. Gestion de campagnes Google Ads et reporting mensuel pour des clients PME/TPE.' },
  ]

  const skillGroups = [
    { label: 'Design & No-code', color: '#f97316', skills: ['Webflow', 'Figma', 'Framer', 'WordPress'] },
    { label: 'Développement',    color: '#3b82f6', skills: ['Next.js', 'React', 'TypeScript', 'GSAP', 'Tailwind', 'Vercel'] },
    { label: 'SEO & Analyse',    color: '#22c55e', skills: ['Semrush', 'Ahrefs', 'Search Console', 'Screaming Frog', 'Analytics'] },
    { label: 'Outils',           color: '#f59e0b', skills: ['Notion', 'Zapier', 'Lottie', 'Slack'] },
  ]

  const stats = [
    { val: 10, suffix: '+', label: 'Clients' },
    { val: 5,  suffix: '',  label: 'Ans d\'exp.' },
    { val: 97, suffix: '%', label: 'Satisfaction' },
    { val: 15, suffix: '+', label: 'Missions' },
  ]

  return (
    <section id="about" style={{ background: 'var(--bg-b)', color: 'var(--txt-b)', padding: mobile ? '5rem 1.5rem' : 'clamp(5rem,8vh,7rem) clamp(1.5rem,4vw,3.5rem)' }}>

      {/* Header */}
      <div style={{ marginBottom: 'clamp(2.5rem,5vh,4rem)' }}>
        <SlideReveal><span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--muted-b)', display: 'block', marginBottom: '0.45rem' }}>03 — À propos</span></SlideReveal>
        <SlideReveal delay={0.08}><h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem,5.5vw,5rem)', letterSpacing: '-1px', lineHeight: 0.9 }}>À PROPOS</h2></SlideReveal>
      </div>

      {/* Bio */}
      <FadeUp delay={0.1}>
        <div style={{ maxWidth: '660px', marginBottom: 'clamp(3rem,6vh,5rem)', background: 'rgba(249,115,22,0.05)', border: '1px solid rgba(249,115,22,0.15)', borderRadius: '1.2rem', padding: 'clamp(1.2rem,3vw,2rem)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: 3, height: '100%', background: 'linear-gradient(to bottom, #f97316, transparent)' }} />
          <p style={{ fontSize: 'clamp(1rem,1.7vw,1.25rem)', lineHeight: 1.82, color: 'var(--txt-b)', fontWeight: 300, paddingLeft: '1rem' }}>
            Freelance webmarketing & design basé en France. Je conçois des stratégies digitales complètes — de la création de l'identité visuelle à l'acquisition, en passant par le design web et le référencement.
          </p>
        </div>
      </FadeUp>

      {/* Grille expérience / skills */}
      <div style={{ display: 'grid', gridTemplateColumns: mobile || tablet ? '1fr' : '1fr 1fr', gap: mobile || tablet ? '3rem' : 'clamp(3rem,6vw,6rem)' }}>

        {/* Expérience accordion */}
        <div>
          <FadeUp><p style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--muted-b)', opacity: 0.45, marginBottom: '0.5rem' }}>Expérience</p></FadeUp>
          {xp.map((e, i) => <ExpItem key={e.role} item={e} index={i} />)}
        </div>

        {/* Compétences par groupe */}
        <div>
          <FadeUp><p style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--muted-b)', opacity: 0.45, marginBottom: '1.4rem' }}>Compétences</p></FadeUp>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.6rem' }}>
            {skillGroups.map((group, i) => (
              <FadeUp key={group.label} delay={i * 0.06}>
                <div>
                  <p style={{ fontSize: '0.62rem', color: group.color, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '0.65rem', opacity: 0.85 }}>{group.label}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {group.skills.map(skill => (
                      <motion.span key={skill} whileHover={{ scale: 1.06, y: -2 }}
                        style={{ background: `${group.color}14`, border: `1px solid ${group.color}30`, color: 'var(--txt-b)', padding: '0.4rem 1rem', borderRadius: '100px', fontSize: '0.88rem', cursor: 'pointer', transition: 'background 0.2s', fontWeight: 400 }}>
                        {skill}
                      </motion.span>
                    ))}
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile || tablet ? 2 : 4}, 1fr)`, gap: '1rem', marginTop: 'clamp(3.5rem,7vh,6rem)', borderTop: '1px solid var(--border-b)', paddingTop: 'clamp(2rem,4vh,3.5rem)' }}>
        {stats.map((s, i) => (
          <FadeUp key={s.label} delay={i * 0.06}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem,4.5vw,4rem)', color: 'var(--txt-b)', lineHeight: 1 }}>
                <CountUp to={s.val} suffix={s.suffix} />
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted-b)', letterSpacing: '2px', textTransform: 'uppercase', marginTop: '0.35rem', opacity: 0.45, fontWeight: 600 }}>{s.label}</div>
            </div>
          </FadeUp>
        ))}
      </div>
    </section>
  )
}

/* ══════════════════════════════════════════════════
   CONTACT
══════════════════════════════════════════════════ */
/* ⚠️ Formspree : crée un compte sur formspree.io, copie ton Form ID ici */
/* ══════════════════════════════════════════════════
   PLAYGROUND — Catch + Score ton site
══════════════════════════════════════════════════ */

/* ── Catch Game ── */
const CATCH_ITEMS = [
  { type: 'normal', color: ['rgba(253,186,116,0.95)', 'rgba(234,88,12,0.9)'],    popColor: '249,115,22',  pts:  1, r: 26, rate: 0.36, wobble: 1.0 },
  { type: 'gold',   color: ['rgba(255,210,80,0.95)',  'rgba(200,130,10,0.9)'],   popColor: '255,200,60',  pts:  2, r: 20, rate: 0.22, wobble: 3.0 },
  { type: 'cyan',   color: ['rgba(80,220,255,0.95)',  'rgba(20,140,210,0.9)'],   popColor: '80,220,255',  pts:  3, r: 13, rate: 0.13, wobble: 0.0 },
  { type: 'pink',   color: ['rgba(255,90,180,0.95)',  'rgba(190,20,110,0.9)'],   popColor: '255,90,180',  pts:  2, r: 17, rate: 0.11, wobble: 5.0 },
  { type: 'bomb',   color: ['rgba(60,60,60,0.97)',    'rgba(20,20,20,0.95)'],    popColor: '255,80,80',   pts: -1, r: 22, rate: 0.11, wobble: 0.5 },
  { type: 'decoy',  color: ['rgba(215,100,255,0.95)', 'rgba(145,15,210,0.9)'],   popColor: '200,60,255',  pts: -2, r: 24, rate: 0.07, wobble: 1.5 },
]

function CatchGame() {
  const [phase, setPhase]   = useState('idle')
  const [score, setScore]   = useState(0)
  const [timeLeft, setTimeLeft] = useState(20)
  const [lastPts, setLastPts]   = useState(null)
  const canvasRef  = useRef()
  const gameRef    = useRef({ items: [], pops: [], running: false, lastSpawn: 0, score: 0 })
  const rafRef     = useRef()
  const timerRef   = useRef()

  const start = useCallback(() => {
    gameRef.current = { items: [], pops: [], running: true, lastSpawn: 0, score: 0 }
    setScore(0); setTimeLeft(20); setLastPts(null); setPhase('playing')
  }, [])

  const stop = useCallback(() => {
    gameRef.current.running = false
    cancelAnimationFrame(rafRef.current)
    clearInterval(timerRef.current)
    setPhase('done')
  }, [])

  useEffect(() => {
    if (phase !== 'playing') return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const resize = () => {
      requestAnimationFrame(() => {
        if (!canvas) return
        const dpr = Math.min(window.devicePixelRatio, 2)
        const r   = canvas.getBoundingClientRect()
        if (!r.width || !r.height) return
        canvas.width  = r.width  * dpr
        canvas.height = r.height * dpr
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      })
    }
    resize()
    window.addEventListener('resize', resize)

    let last = 0
    const tick = t => {
      if (!gameRef.current.running) return
      const dt  = Math.min(t - last, 50); last = t
      const W   = canvas.getBoundingClientRect().width
      const H   = canvas.getBoundingClientRect().height
      const age = (20 - (gameRef.current.timeLeft ?? 20)) / 20 // 0→1 au fil du jeu
      ctx.clearRect(0, 0, W * 2, H * 2)

      /* Spawn — intervalle irrégulier : vagues rapides puis pauses */
      const spawnInterval = (440 - age * 220) * (0.5 + Math.random() * 1.0)
      if (t - gameRef.current.lastSpawn > spawnInterval && gameRef.current.items.length < 16) {
        gameRef.current.lastSpawn = t
        let rand = Math.random(), def = CATCH_ITEMS[0], cum = 0
        for (const d of CATCH_ITEMS) { cum += d.rate; if (rand < cum) { def = d; break } }
        const side = Math.floor(Math.random() * 4) // 0=top 1=right 2=bottom 3=left
        const isBomb = def.type === 'bomb'
        // Vitesse imprévisible : fourchette large + pic aléatoire + accélération non-linéaire
        const burst  = Math.random() < 0.18 ? 1.8 : 1           // 18% de chance de pic de vitesse
        const spd    = burst * (isBomb ? 160 : 90 + Math.random() * 160) * (1 + age * (0.6 + Math.random() * 0.8))
        const spr  = (Math.random() - 0.5) * 0.9 // angle spread ±~52°
        let sx, sy, svx, svy
        if      (side === 0) { sx = def.r + Math.random()*(W-def.r*2); sy = -def.r;    svx =  Math.sin(spr)*spd; svy =  Math.cos(spr)*spd }
        else if (side === 1) { sx = W+def.r;  sy = def.r + Math.random()*(H-def.r*2);  svx = -Math.cos(spr)*spd; svy =  Math.sin(spr)*spd }
        else if (side === 2) { sx = def.r + Math.random()*(W-def.r*2); sy = H+def.r;   svx =  Math.sin(spr)*spd; svy = -Math.cos(spr)*spd }
        else                 { sx = -def.r;   sy = def.r + Math.random()*(H-def.r*2);   svx =  Math.cos(spr)*spd; svy =  Math.sin(spr)*spd }
        gameRef.current.items.push({
          ...def, id: t + Math.random(),
          x: sx, y: sy, vx: svx, vy: svy, side,
          phase: Math.random() * Math.PI * 2,
          wobbleSign: Math.random() > 0.5 ? 1 : -1,
        })
      }

      /* Items */
      gameRef.current.items = gameRef.current.items.filter(item => {
        const wAmt = Math.sin(t * 0.002 + item.phase) * item.wobble * item.wobbleSign
        item.x += item.vx * dt / 1000 + (item.side > 1 ? 0 : wAmt)
        item.y += item.vy * dt / 1000 + (item.side > 1 ? wAmt : 0)
        if (item.x < -item.r*3 || item.x > W+item.r*3 || item.y < -item.r*3 || item.y > H+item.r*3) return false

        ctx.shadowBlur = 0

        /* Effets pre-sphere par type */
        if (item.type === 'decoy') {
          /* Anneau pulsé trompeur — légèrement rouge au bord */
          const ringR = item.r + 4 + Math.sin(t * 0.005 + item.phase) * 2
          ctx.beginPath(); ctx.arc(item.x, item.y, ringR, 0, Math.PI * 2)
          ctx.strokeStyle = 'rgba(200,40,255,0.35)'; ctx.lineWidth = 1; ctx.stroke()
        } else if (item.type === 'cyan') {
          const ringR = item.r + 5 + Math.sin(t * 0.003 + item.phase) * 2
          ctx.beginPath(); ctx.arc(item.x, item.y, ringR, 0, Math.PI * 2)
          ctx.strokeStyle = 'rgba(80,220,255,0.4)'; ctx.lineWidth = 1.5; ctx.stroke()
          ctx.shadowColor = 'rgba(80,220,255,0.95)'; ctx.shadowBlur = 20
        } else if (item.type === 'pink') {
          const auraR = item.r + 7 + Math.sin(t * 0.004 + item.phase) * 3
          const aura  = ctx.createRadialGradient(item.x, item.y, item.r * 0.5, item.x, item.y, auraR)
          aura.addColorStop(0, 'rgba(255,90,180,0.28)'); aura.addColorStop(1, 'rgba(255,90,180,0)')
          ctx.beginPath(); ctx.arc(item.x, item.y, auraR, 0, Math.PI * 2)
          ctx.fillStyle = aura; ctx.fill()
          ctx.shadowColor = 'rgba(255,90,180,0.8)'; ctx.shadowBlur = 14
        } else if (item.type === 'bomb') {
          ctx.shadowColor = 'rgba(255,30,30,0.95)'; ctx.shadowBlur = 26
        }

        /* Sphere */
        const g = ctx.createRadialGradient(item.x - item.r*0.3, item.y - item.r*0.35, 0, item.x, item.y, item.r)
        g.addColorStop(0, item.color[0]); g.addColorStop(1, item.color[1])
        ctx.beginPath(); ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2)
        ctx.fillStyle = g; ctx.fill()
        ctx.shadowBlur = 0

        if (item.type === 'bomb') {
          /* ✕ rouge */
          ctx.fillStyle = 'rgba(255,60,60,0.97)'
          ctx.font = `bold ${Math.round(item.r * 1.1)}px sans-serif`
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
          ctx.fillText('✕', item.x, item.y)
        } else if (item.type === 'decoy') {
          /* Specular comme normal pour tromper */
          const hg = ctx.createRadialGradient(item.x - item.r*0.28, item.y - item.r*0.36, 0, item.x - item.r*0.15, item.y - item.r*0.22, item.r*0.6)
          hg.addColorStop(0, 'rgba(255,255,255,0.38)'); hg.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.beginPath(); ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2)
          ctx.fillStyle = hg; ctx.fill()
          /* Rim */
          ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.5
          ctx.beginPath(); ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2); ctx.stroke()
          /* "?" discret */
          ctx.fillStyle = 'rgba(255,255,255,0.75)'
          ctx.font = `bold ${Math.round(item.r * 0.72)}px sans-serif`
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
          ctx.fillText('?', item.x, item.y)
        } else {
          /* Specular highlight commun */
          const hg = ctx.createRadialGradient(item.x - item.r*0.28, item.y - item.r*0.36, 0, item.x - item.r*0.15, item.y - item.r*0.22, item.r*0.6)
          hg.addColorStop(0, 'rgba(255,255,255,0.42)'); hg.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.beginPath(); ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2)
          ctx.fillStyle = hg; ctx.fill()

          if (item.type === 'gold') {
            /* Sparkle tournant 4 branches */
            ctx.save(); ctx.translate(item.x, item.y); ctx.rotate(t * 0.0015)
            ctx.strokeStyle = 'rgba(255,240,100,0.8)'; ctx.lineWidth = 1.3
            for (let i = 0; i < 4; i++) {
              const a = (i / 4) * Math.PI * 2
              ctx.beginPath()
              ctx.moveTo(Math.cos(a) * item.r * 0.22, Math.sin(a) * item.r * 0.22)
              ctx.lineTo(Math.cos(a) * item.r * 0.86, Math.sin(a) * item.r * 0.86)
              ctx.stroke()
            }
            ctx.restore()
          }

          /* Rim */
          ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1.5
          ctx.beginPath(); ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2); ctx.stroke()
          /* Label */
          ctx.fillStyle = 'rgba(255,255,255,0.92)'
          ctx.font = `bold ${Math.round(item.r * 0.68)}px sans-serif`
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
          ctx.fillText(item.pts > 0 ? `+${item.pts}` : item.pts, item.x, item.y)
        }
        return true
      })

      /* Pops colorées */
      gameRef.current.pops = gameRef.current.pops.filter(p => {
        p.life -= dt / 350
        if (p.life <= 0) return false
        p.particles.forEach(par => {
          par.x += par.vx * dt / 14; par.y += par.vy * dt / 14; par.vy += 0.2
          ctx.beginPath(); ctx.arc(par.x, par.y, par.r * p.life, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${p.popColor},${p.life * 0.85})`; ctx.fill()
        })
        return true
      })

      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)

    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        gameRef.current.timeLeft = t - 1
        if (t <= 1) { stop(); return 0 }
        return t - 1
      })
    }, 1000)

    /* Touch */
    const onTouch = e => {
      e.preventDefault()
      const touch = e.touches[0]
      handleHit(touch.clientX, touch.clientY)
    }
    canvas.addEventListener('touchstart', onTouch, { passive: false })

    return () => {
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('touchstart', onTouch)
      cancelAnimationFrame(rafRef.current)
      clearInterval(timerRef.current)
    }
  }, [phase, stop])

  const handleHit = useCallback((cx, cy) => {
    const canvas = canvasRef.current; if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = cx - rect.left, y = cy - rect.top
    const idx = gameRef.current.items.findIndex(item => Math.hypot(item.x - x, item.y - y) < item.r + 10)
    if (idx < 0) return
    const item = gameRef.current.items[idx]
    gameRef.current.items.splice(idx, 1)
    gameRef.current.score = Math.max(0, gameRef.current.score + item.pts)
    setScore(gameRef.current.score)
    setLastPts(item.pts)
    setTimeout(() => setLastPts(null), 800)
    const nPar = item.type === 'bomb' ? 12 : item.pts >= 3 ? 14 : 8
    gameRef.current.pops.push({
      life: 1, popColor: item.popColor,
      particles: Array.from({ length: nPar }, () => ({ x: item.x, y: item.y, vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.5) * 9 - 3, r: 2 + Math.random() * 4 })),
    })
  }, [])

  const scoreMsg = score < 5 ? 'Pas mal !' : score < 12 ? 'Bien joué ! 🎯' : score < 20 ? 'Excellent ! ⚡' : 'Insane ! 🏆'

  return (
    <div>
      {phase === 'idle' && (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
          <p style={{ color: 'var(--muted-a)', fontSize: '0.92rem', lineHeight: 1.7, marginBottom: '2rem' }}>
            Des sphères surgissent de partout. Tu as <strong style={{ color: 'var(--txt-a)' }}>20 secondes</strong> pour en attraper un maximum.<br/>
            <span style={{ fontSize: '0.78rem', opacity: 0.6 }}>Violet +1 · Or +2 · Rose +2 · Cyan +3 · ? Leurre −2 · ✕ Bombe −1</span>
          </p>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={start}
            style={{ background: 'var(--txt-a)', color: 'var(--bg-a)', border: 'none', padding: '0.85rem 2.2rem', borderRadius: '100px', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}>
            Jouer →
          </motion.button>
        </div>
      )}

      {phase === 'playing' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', lineHeight: 1 }}>{score}</span>
              <AnimatePresence>
                {lastPts !== null && <motion.span key={Date.now()} initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -24 }} transition={{ duration: 0.75 }} style={{ color: lastPts < 0 ? '#ef4444' : lastPts >= 3 ? '#22d3ee' : '#fb923c', fontWeight: 700, fontSize: '0.95rem' }}>{lastPts > 0 ? `+${lastPts}` : lastPts}</motion.span>}
              </AnimatePresence>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: `${(timeLeft / 20) * 80}px`, height: 4, background: timeLeft > 7 ? '#f97316' : '#ef4444', borderRadius: 2, transition: 'width 1s linear, background 0.3s', maxWidth: 80 }} />
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', minWidth: '2ch', textAlign: 'right' }}>{timeLeft}</span>
            </div>
          </div>
          <canvas ref={canvasRef} onClick={e => handleHit(e.clientX, e.clientY)}
            style={{ width: '100%', height: 340, borderRadius: '1rem', background: 'rgba(255,255,255,0.025)', border: '1px solid var(--border-a)', cursor: 'crosshair', display: 'block', touchAction: 'none' }} />
        </div>
      )}

      {phase === 'done' && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          style={{ textAlign: 'center', padding: '2.5rem 1rem', background: 'rgba(249,115,22,0.06)', border: '1px solid rgba(249,115,22,0.2)', borderRadius: '1.2rem' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(3rem,8vw,5rem)', lineHeight: 1, marginBottom: '0.5rem' }}>{score}</div>
          <p style={{ color: 'var(--muted-a)', marginBottom: '0.4rem', fontSize: '1rem' }}>{scoreMsg}</p>
          <p style={{ color: 'var(--muted-a)', fontSize: '0.78rem', opacity: 0.5, marginBottom: '1.8rem' }}>points en 20 secondes</p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <motion.button whileTap={{ scale: 0.96 }} onClick={start}
              style={{ background: 'transparent', border: '1px solid var(--border-a)', color: 'var(--muted-a)', padding: '0.7rem 1.5rem', borderRadius: '100px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}>
              Rejouer
            </motion.button>
            <motion.a href="#contact" whileTap={{ scale: 0.96 }}
              style={{ background: 'var(--txt-a)', color: 'var(--bg-a)', padding: '0.7rem 1.5rem', borderRadius: '100px', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none', cursor: 'pointer' }}>
              Me contacter →
            </motion.a>
          </div>
        </motion.div>
      )}
    </div>
  )
}

/* ── Section Playground ── */
function Playground() {
  const { mobile } = useBreakpoint()

  return (
    <section id="playground" style={{ background: 'var(--bg-a)', color: 'var(--txt-a)', padding: mobile ? '5rem 1.5rem' : 'clamp(5rem,8vh,7rem) clamp(1.5rem,4vw,3.5rem)' }}>
      <div style={{ marginBottom: mobile ? '2rem' : 'clamp(2.5rem,4vh,3.5rem)' }}>
        <SlideReveal><span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--muted-a)', display: 'block', marginBottom: '0.45rem' }}>05 — Playground</span></SlideReveal>
        <SlideReveal delay={0.08}><h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem,5.5vw,5rem)', letterSpacing: '-1px', lineHeight: 0.9 }}>JOUE<br/>UN PEU</h2></SlideReveal>
      </div>

      <FadeUp delay={0.12}>
        <div style={{ maxWidth: 680, margin: '0 auto' }}>
          <CatchGame />
        </div>
      </FadeUp>
    </section>
  )
}

const FORMSPREE_ID = 'mojybwww'

function Contact() {
  const { mobile, tablet } = useBreakpoint()
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [form, setForm] = useState({ nom:'', email:'', projet:'', message:'', _gotcha:'' })
  const { isDark } = useTheme()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form._gotcha) return // honeypot anti-spam
    setSending(true)
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: form.nom, email: form.email, projet: form.projet, message: form.message }),
      })
      if (res.ok) setSent(true)
    } catch {}
    setSending(false)
  }
  const inp = { width:'100%', background:'var(--input-bg)', border:'1px solid var(--input-border)', borderRadius:'0.7rem', padding:'0.95rem 1.1rem', fontSize:'0.95rem', outline:'none', color:'var(--txt-a)', fontFamily:'var(--font-body)', boxSizing:'border-box', transition:'border-color 0.2s, background 0.2s' }
  const focus = e => { e.target.style.borderColor = isDark ? 'rgba(255,255,255,0.32)' : 'rgba(0,0,0,0.35)'; e.target.style.background = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)' }
  const blur  = e => { e.target.style.borderColor='var(--input-border)'; e.target.style.background='var(--input-bg)' }

  return (
    <section id="contact" style={{ background:'var(--bg-a)', color:'var(--txt-a)', padding:mobile?'5rem 1.5rem 4.5rem':'clamp(5rem,8vh,7rem) clamp(1.5rem,4vw,3.5rem) clamp(4rem,7vh,6rem)' }}>
      <div style={{ marginBottom:mobile?'3rem':'clamp(3.5rem,6vh,5.5rem)' }}>
        <SlideReveal><span style={{ fontSize:'0.62rem', fontWeight:700, letterSpacing:'3px', textTransform:'uppercase', color:'var(--muted-a)', display:'block', marginBottom:'0.45rem' }}>04 — Contact</span></SlideReveal>
        <SlideReveal delay={0.08}>
          <h2 style={{ fontFamily:'var(--font-display)', fontSize:mobile?'clamp(2.8rem,10vw,4.5rem)':'clamp(4rem,8vw,8rem)', letterSpacing:'-2px', lineHeight:0.88 }}>ON TRAVAILLE<br/>ENSEMBLE ?</h2>
        </SlideReveal>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:mobile||tablet?'1fr':'1fr 1fr', gap:mobile||tablet?'2.5rem':'clamp(3rem,8vw,7rem)', alignItems:'start' }}>

        {/* Infos */}
        <FadeUp delay={0.1}>
          <p style={{ color:'var(--muted-a)', fontSize:'clamp(0.9rem,1.3vw,1.05rem)', lineHeight:1.82, marginBottom:'2.2rem' }}>
            Décrivez-moi votre projet en quelques lignes.<br/>Je reviens vers vous dans les <strong style={{ color:'var(--txt-a)', fontWeight:600 }}>24h</strong>.
          </p>

          <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem', marginBottom:'2.2rem' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'0.6rem', color:'var(--muted-a)', fontSize:'0.9rem' }}>
              <span style={{ width:5, height:5, borderRadius:'50%', background:'var(--muted-a)', opacity:0.4, flexShrink:0 }} />
              France — Remote
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:'0.6rem' }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:'#22c55e', animation:'pulse 2s infinite', flexShrink:0 }} />
              <span style={{ fontSize:'0.88rem', color:'var(--muted-a)', opacity:0.72 }}>Disponible pour de nouveaux projets</span>
            </div>
          </div>

          <div style={{ borderTop:'1px solid var(--border-a)', paddingTop:'1.5rem' }}>
            <p style={{ fontSize:'0.62rem', fontWeight:700, letterSpacing:'2.5px', textTransform:'uppercase', color:'var(--muted-a)', opacity:0.4, marginBottom:'1rem' }}>Me retrouver</p>
            <div style={{ display:'flex', gap:'0.6rem', flexWrap:'wrap' }}>
              {[['LinkedIn','https://www.linkedin.com/in/yassine-oitahar/']].map(([s, u]) => (
                <a key={s} href={u} target="_blank" rel="noreferrer"
                  style={{ display:'inline-flex', alignItems:'center', padding:'0.5rem 1.1rem', borderRadius:'100px', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', color:'var(--muted-a)', fontSize:'0.82rem', fontWeight:500, textDecoration:'none', cursor: 'pointer', transition:'all 0.22s' }}
                  onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.1)'; e.currentTarget.style.color='var(--txt-a)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.2)' }}
                  onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.05)'; e.currentTarget.style.color='var(--muted-a)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.1)' }}>
                  {s}
                </a>
              ))}
            </div>
          </div>
        </FadeUp>

        {/* Formulaire */}
        <FadeUp delay={0.18}>
          <AnimatePresence mode="wait">
            {sent ? (
              <motion.div key="done" initial={{ opacity:0, scale:0.94 }} animate={{ opacity:1, scale:1 }}
                style={{ textAlign:'center', padding:'3.5rem 2rem', background:'rgba(34,197,94,0.06)', border:'1px solid rgba(34,197,94,0.2)', borderRadius:'1.4rem' }}>
                <motion.div initial={{ scale:0 }} animate={{ scale:1 }} transition={{ type:'spring', damping:12 }}
                  style={{ fontSize:'3rem', marginBottom:'1rem' }}>✅</motion.div>
                <h3 style={{ fontFamily:'var(--font-display)', fontSize:'2rem', marginBottom:'0.4rem' }}>Envoyé !</h3>
                <p style={{ color:'var(--muted-a)', fontSize:'0.9rem' }}>Je reviens vers vous dans les 24h.</p>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={handleSubmit}
                style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                {/* Honeypot anti-spam — invisible */}
                <input type="text" name="_gotcha" value={form._gotcha} onChange={e => setForm(p=>({...p,_gotcha:e.target.value}))} style={{ display:'none' }} tabIndex={-1} autoComplete="off" />
                <div style={{ display:'grid', gridTemplateColumns:mobile?'1fr':'1fr 1fr', gap:'1rem' }}>
                  {[{key:'nom',label:'Nom',type:'text'},{key:'email',label:'Email *',type:'email'}].map(f => (
                    <div key={f.key}>
                      <label style={{ fontSize:'0.68rem', color:'var(--muted-a)', display:'block', marginBottom:'0.45rem', fontWeight:700, letterSpacing:'2px', textTransform:'uppercase' }}>{f.label}</label>
                      <input type={f.type} required={f.key==='email'} value={form[f.key]} onChange={e => setForm(p => ({...p,[f.key]:e.target.value}))} style={inp} onFocus={focus} onBlur={blur} />
                    </div>
                  ))}
                </div>
                <div>
                  <label style={{ fontSize:'0.68rem', color:'var(--muted-a)', display:'block', marginBottom:'0.45rem', fontWeight:700, letterSpacing:'2px', textTransform:'uppercase' }}>Votre projet</label>
                  <input type="text" value={form.projet} onChange={e => setForm(p => ({...p,projet:e.target.value}))} placeholder="Ex : refonte site Webflow, audit SEO…" style={inp} onFocus={focus} onBlur={blur} />
                </div>
                <div>
                  <label style={{ fontSize:'0.68rem', color:'var(--muted-a)', display:'block', marginBottom:'0.45rem', fontWeight:700, letterSpacing:'2px', textTransform:'uppercase' }}>Message *</label>
                  <textarea rows={4} required value={form.message} onChange={e => setForm(p => ({...p,message:e.target.value}))} style={{ ...inp, resize:'vertical' }} onFocus={focus} onBlur={blur} />
                </div>
                <motion.button whileHover={{ scale:1.015 }} whileTap={{ scale:0.985 }} type="submit" disabled={sending}
                  style={{ background:'var(--txt-a)', color:'var(--bg-a)', border:'none', padding:'1rem', borderRadius:'0.7rem', fontWeight:700, fontSize:'0.95rem', cursor: 'pointer', marginTop:'0.2rem', opacity: sending ? 0.6 : 1 }}>
                  {sending ? 'Envoi...' : 'Envoyer →'}
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>
        </FadeUp>
      </div>
    </section>
  )
}

/* ─── Footer ────────────────────────────────────── */
function Footer() {
  const { mobile } = useBreakpoint()
  return (
    <footer style={{ background:'var(--bg-a)', borderTop:'1px solid var(--border-a)', padding:mobile?'1.5rem 1.5rem':'1.6rem clamp(1.5rem,4vw,3.5rem)', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'0.75rem' }}>
      <div style={{ color:'var(--txt-a)', opacity:0.4 }}><Logo height={18} /></div>
      {!mobile && <span style={{ color:'var(--muted-a)', fontSize:'0.7rem', opacity:0.22 }}>© {new Date().getFullYear()} Yassine Oitahar (Watar) — Tous droits réservés</span>}
      <div style={{ display:'flex', gap:'1.4rem' }}>
        <a href="https://www.linkedin.com/in/yassine-oitahar/" target="_blank" rel="noreferrer"
          style={{ color:'var(--muted-a)', fontSize:'0.72rem', textDecoration:'none', opacity:0.28, transition:'opacity 0.2s', cursor: 'pointer' }}
          onMouseEnter={e=>e.target.style.opacity='0.8'} onMouseLeave={e=>e.target.style.opacity='0.28'}>LinkedIn</a>
      </div>
    </footer>
  )
}

/* ══════════════════════════════════════════════════
   APP
══════════════════════════════════════════════════ */
export default function App() {
  const [isDark, setIsDark] = useState(true)
  const { mobile, tablet, desktop } = useBreakpoint()
  const active = useActiveSection()
  const location = useLocation()
  const isHome = location.pathname === '/'
  const PANEL_W = 'clamp(260px,32vw,380px)'
  const { scrollYProgress } = useScroll()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  useEffect(() => {
    const lenis = new Lenis({ duration:1.25, easing: t => Math.min(1, 1.001-Math.pow(2,-10*t)) })
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf) }
    requestAnimationFrame(raf)
    return () => lenis.destroy()
  }, [])

  // Scroll to top on route change
  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname])

  return (
    <ThemeCtx.Provider value={{ isDark, toggle: () => setIsDark(d => !d) }}>
      {isHome && <PageIntro />}
      {isHome && <motion.div style={{ position:'fixed', top:0, left:desktop?PANEL_W:0, right:0, height:'2px', background:'var(--txt-a)', transformOrigin:'0%', zIndex:9000, scaleX:scrollYProgress, opacity:0.55 }} />}

      <div style={{ display:'flex', minHeight:'100dvh' }}>
        {isHome && desktop && <LeftPanel active={active} />}
        <div style={{ flex:1, minWidth:0, marginLeft: isHome && desktop ? PANEL_W : 0, display:'flex', flexDirection:'column' }}>
          {isHome && !desktop && <MobileHeader />}
          <Routes>
            <Route path="/" element={<>
              {USE_HERO_V2 ? <HeroV2 /> : <Intro />}
              <Marquee />
              <Projects />
              <SectionReveal><Services /></SectionReveal>
              <SectionReveal><About /></SectionReveal>
              <SectionReveal><Playground /></SectionReveal>
              <SectionReveal><Contact /></SectionReveal>
              <Footer />
            </>} />
            <Route path="/projets"       element={<ProjetsPage />} />
            <Route path="/projets/:slug" element={<ProjetDetailPage />} />
          </Routes>
        </div>
      </div>
    </ThemeCtx.Provider>
  )
}
