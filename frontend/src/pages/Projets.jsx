import { useState, useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ThemeCtx } from '../App'
import { projects } from '../data/projects'

const allReal = projects.filter(p => !p.ghost)
const ghosts  = projects.filter(p => p.ghost)

/* ── Sub-nav ──────────────────────────────────────────────────── */
function SubNav() {
  const { isDark, toggle } = useContext(ThemeCtx)
  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 500,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '1rem clamp(1rem,4vw,3rem)',
      background: 'var(--bg-a)',
      borderBottom: '1px solid var(--border-a)',
    }}>
      <Link to="/" style={{ display:'flex', alignItems:'center', gap:'0.5rem', textDecoration:'none', color:'var(--muted-a)', fontSize:'0.7rem', letterSpacing:'0.05em', cursor: 'pointer' }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
          <path d="M19 12H5M5 12l7-7M5 12l7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Accueil
      </Link>

      <span style={{ fontFamily:'var(--font-display)', fontSize:'0.7rem', letterSpacing:'3px', textTransform:'uppercase', color:'var(--muted-a)', opacity:0.5 }}>
        Projets
      </span>

      {/* Même toggle que la home */}
      <button
        onClick={toggle}
        aria-label="Changer le thème"
        className={`theme-toggle${!isDark ? ' active' : ''}`}
        style={{ cursor: 'pointer' }}
      />
    </nav>
  )
}

/* ── Card projet ─────────────────────────────────────────────── */
function ProjectCard({ project, index }) {
  const [hovered, setHovered] = useState(false)
  /* Incoming = on a titleOnly. noImg seul ne suffit pas. */
  const isBientot = !!project.titleOnly
  const hasDetail = !!project.slug && !isBientot

  const inner = (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22,1,0.36,1], delay: index * 0.06 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ position:'relative', cursor: hasDetail ? 'none' : 'default' }}
    >
      {/* ── Visuel ── */}
      <div style={{
        position: 'relative',
        width: '100%',
        paddingBottom: '72%',
        borderRadius: '0.9rem',
        overflow: 'hidden',
        marginBottom: '1.1rem',
        boxShadow: hovered ? `0 20px 60px ${project.accent}28` : '0 2px 12px rgba(0,0,0,0.12)',
        transition: 'box-shadow 0.4s ease',
      }}>
        {/* Image ou gradient */}
        {project.noImg || !project.img ? (
          <motion.div
            animate={{ scale: hovered ? 1.04 : 1 }}
            transition={{ duration: 0.7, ease: [0.22,1,0.36,1] }}
            style={{ position:'absolute', inset:0, background: project.gradient }}
          >
            {/* Orbe central */}
            <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'0.7rem' }}>
              <motion.div
                animate={{ scale: hovered ? 1.2 : 1, opacity: hovered ? 1 : 0.7 }}
                transition={{ duration: 0.5 }}
                style={{ width: 48, height: 48, borderRadius:'50%', border:`1.5px solid ${project.accent}60`, display:'flex', alignItems:'center', justifyContent:'center' }}
              >
                <div style={{ width: 10, height: 10, borderRadius:'50%', background: project.accent }} />
              </motion.div>
              {isBientot && (
                <span style={{ fontSize:'0.52rem', fontWeight:700, letterSpacing:'3px', textTransform:'uppercase', color:`${project.accent}95` }}>
                  Bientôt — {project.year}
                </span>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.img
            src={project.img} alt={project.title} loading="lazy"
            animate={{ scale: hovered ? 1.07 : 1 }}
            transition={{ duration: 0.7, ease: [0.22,1,0.36,1] }}
            style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', display:'block',
              filter: isBientot ? 'brightness(0.4) saturate(0.5)' : hovered ? 'brightness(0.75)' : 'brightness(0.88)',
              transition: 'filter 0.4s',
            }}
          />
        )}

        {/* Gradient overlay */}
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 55%)', pointerEvents:'none' }} />

        {/* Accent overlay au hover */}
        <motion.div animate={{ opacity: hovered ? 1 : 0 }} transition={{ duration: 0.3 }}
          style={{ position:'absolute', inset:0, background:`linear-gradient(135deg, ${project.accent}25, transparent 55%)`, pointerEvents:'none' }} />

        {/* Numéro */}
        <span style={{ position:'absolute', top:'1rem', left:'1.1rem', fontFamily:'var(--font-display)', fontSize:'0.72rem', color:'rgba(255,255,255,0.35)', letterSpacing:'2px' }}>
          {project.num}
        </span>

        {/* Année */}
        <span style={{ position:'absolute', top:'1rem', right:'1.1rem', fontSize:'0.65rem', color:'rgba(255,255,255,0.35)', letterSpacing:'1px' }}>
          {project.year}
        </span>

        {/* Badge bientôt */}
        {isBientot && (
          <div style={{ position:'absolute', bottom:'1rem', left:'1.1rem' }}>
            <span style={{ fontSize:'0.55rem', fontWeight:700, letterSpacing:'2.5px', textTransform:'uppercase', color: project.accent, background:`${project.accent}22`, border:`1px solid ${project.accent}50`, padding:'0.22rem 0.7rem', borderRadius:'100px' }}>
              Bientôt
            </span>
          </div>
        )}

        {/* CTA hover */}
        {hasDetail && (
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:8 }}
                transition={{ duration:0.22 }}
                style={{ position:'absolute', bottom:'1rem', right:'1.1rem' }}
              >
                <span style={{ fontSize:'0.65rem', fontWeight:700, color:'white', background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.3)', padding:'0.32rem 0.85rem', borderRadius:'100px', backdropFilter:'blur(8px)', whiteSpace:'nowrap' }}>
                  Voir le projet ↗
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* ── Texte sous la card ── */}
      <div style={{ padding:'0 0.25rem' }}>
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'0.5rem', marginBottom:'0.4rem' }}>
          <h3 style={{ fontFamily:'var(--font-display)', fontSize:'clamp(1.15rem,2vw,1.5rem)', color:'var(--txt-a)', letterSpacing:'-0.01em', lineHeight:1.1 }}>
            {project.title || '—'}
          </h3>
          {hasDetail && (
            <motion.span
              animate={{ x: hovered ? 4 : 0, opacity: hovered ? 1 : 0.4 }}
              transition={{ duration:0.25 }}
              style={{ fontSize:'0.8rem', color: project.accent, flexShrink:0, paddingTop:'0.1rem' }}
            >→</motion.span>
          )}
        </div>

        <div style={{ display:'flex', gap:'0.4rem', flexWrap:'wrap', alignItems:'center' }}>
          <span style={{ fontSize:'0.62rem', color:'var(--muted-a)', letterSpacing:'0.5px' }}>{project.category}</span>
          {project.tags?.slice(0,2).map(t => (
            <span key={t} style={{ fontSize:'0.58rem', color: project.accent, background:`${project.accent}18`, padding:'0.1rem 0.5rem', borderRadius:'100px', fontWeight:600 }}>{t}</span>
          ))}
        </div>
      </div>
    </motion.article>
  )

  if (hasDetail) {
    return <Link to={`/projets/${project.slug}`} style={{ textDecoration:'none', display:'block' }}>{inner}</Link>
  }
  return inner
}

/* ── Ghost card ───────────────────────────────────────────────── */
function GhostCard({ project, index }) {
  return (
    <motion.div
      initial={{ opacity:0, y:28 }} animate={{ opacity:1, y:0 }}
      transition={{ duration:0.55, delay: index * 0.05 }}
    >
      <div style={{ position:'relative', width:'100%', paddingBottom:'72%', borderRadius:'0.9rem', overflow:'hidden', marginBottom:'1.1rem' }}>
        <img src={project.img} alt="" loading="lazy"
          style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', filter:'blur(18px) brightness(0.18) saturate(0.3)', transform:'scale(1.1)' }} />
        <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'0.7rem' }}>
          <div style={{ width:32, height:32, borderRadius:'50%', border:`1.5px solid ${project.accent}50`, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <div style={{ width:6, height:6, borderRadius:'50%', background:project.accent, opacity:0.7 }} />
          </div>
          <span style={{ fontFamily:'var(--font-display)', fontSize:'0.62rem', letterSpacing:'4px', textTransform:'uppercase', color:'rgba(255,255,255,0.22)' }}>Incoming</span>
        </div>
        <span style={{ position:'absolute', top:'1rem', left:'1.1rem', fontFamily:'var(--font-display)', fontSize:'0.72rem', color:'rgba(255,255,255,0.2)', letterSpacing:'2px' }}>{project.num}</span>
      </div>
      <div style={{ padding:'0 0.25rem' }}>
        <div style={{ height:'0.9rem', width:'55%', background:'var(--border-a)', borderRadius:3, marginBottom:'0.5rem' }} />
        <div style={{ height:'0.65rem', width:'30%', background:'var(--border-a)', borderRadius:3, opacity:0.5 }} />
      </div>
    </motion.div>
  )
}

/* ── Page ─────────────────────────────────────────────────────── */
export default function ProjetsPage() {
  const [filter, setFilter] = useState('Tous')
  const categories = ['Tous', ...new Set(allReal.map(p => p.category).filter(Boolean))]
  const filtered   = filter === 'Tous' ? allReal : allReal.filter(p => p.category === filter)

  useEffect(() => {
    const title = 'Projets — Yassine Watar'
    const desc  = 'Découvrez les projets de Yassine Watar : webmarketing, design, Webflow, SEO et stratégie digitale pour PME et startups.'

    document.title = title

    let metaDesc = document.querySelector('meta[name="description"]')
    if (metaDesc) metaDesc.setAttribute('content', desc)

    let metaOgTitle = document.querySelector('meta[property="og:title"]')
    if (metaOgTitle) metaOgTitle.setAttribute('content', title)

    let metaOgDesc = document.querySelector('meta[property="og:description"]')
    if (metaOgDesc) metaOgDesc.setAttribute('content', desc)

    let metaOgUrl = document.querySelector('meta[property="og:url"]')
    if (metaOgUrl) metaOgUrl.setAttribute('content', 'https://watar.fr/projets')

    let link = document.querySelector('link[rel="canonical"]')
    if (link) link.setAttribute('href', 'https://watar.fr/projets')

    return () => {
      document.title = 'Yassine Watar (Oitahar) — Freelance Webmarketing & Design'
      if (metaDesc) metaDesc.setAttribute('content', 'Yassine Oitahar, alias Yassine Watar — freelance webmarketing & design basé en France. Stratégie digitale, création de sites web et référencement SEO pour PME et startups.')
      if (metaOgTitle) metaOgTitle.setAttribute('content', 'Yassine Watar — Freelance Webmarketing & Design')
      if (metaOgDesc) metaOgDesc.setAttribute('content', 'Freelance webmarketing & design basé en France. Stratégie digitale, création de sites web et référencement SEO pour PME et startups.')
      if (metaOgUrl) metaOgUrl.setAttribute('content', 'https://watar.fr')
      if (link) link.setAttribute('href', 'https://watar.fr')
    }
  }, [])

  return (
    <div style={{ background:'var(--bg-a)', color:'var(--txt-a)', minHeight:'100vh' }}>
      <SubNav />

      <div style={{ padding:'clamp(2.5rem,5vw,5rem) clamp(1rem,4vw,3rem)' }}>

        {/* En-tête */}
        <div style={{ marginBottom:'clamp(2rem,4vw,4rem)' }}>
          <motion.p initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.5 }}
            style={{ fontSize:'0.6rem', fontWeight:700, letterSpacing:'3px', textTransform:'uppercase', color:'var(--muted-a)', marginBottom:'0.7rem', opacity:0.5 }}>
            01 — Portfolio
          </motion.p>
          <motion.h1 initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.65, delay:0.06 }}
            style={{ fontFamily:'var(--font-display)', fontSize:'clamp(2.6rem,8vw,6.5rem)', letterSpacing:'-2px', lineHeight:0.9, marginBottom:'1.2rem' }}>
            MES PROJETS
          </motion.h1>
          <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ duration:0.5, delay:0.15 }}
            style={{ fontSize:'clamp(0.82rem,1.2vw,1rem)', color:'var(--muted-a)', maxWidth:460, lineHeight:1.65 }}>
            Sélection de réalisations en webmarketing, design et développement web.
          </motion.p>
        </div>

        {/* Filtres */}
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ duration:0.4, delay:0.2 }}
          style={{ display:'flex', gap:'0.45rem', flexWrap:'wrap', marginBottom:'clamp(2rem,4vw,3.5rem)' }}>
          {categories.map(cat => (
            <button key={cat} onClick={() => setFilter(cat)} style={{
              background: filter === cat ? 'var(--txt-a)' : 'transparent',
              color:      filter === cat ? 'var(--bg-a)'  : 'var(--muted-a)',
              border: `1px solid ${filter === cat ? 'var(--txt-a)' : 'var(--border-a)'}`,
              padding:'0.35rem 0.9rem', borderRadius:'100px', fontSize:'0.68rem', fontWeight:600, cursor: 'pointer',
              transition:'all 0.22s cubic-bezier(0.22,1,0.36,1)',
            }}>
              {cat}
            </button>
          ))}
        </motion.div>

        {/* Grille — 2 colonnes desktop, 1 mobile */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 420px), 1fr))',
          gap: 'clamp(1.5rem,3vw,3.5rem)',
          marginBottom: 'clamp(3rem,5vw,5rem)',
        }}>
          {filtered.map((p, i) => (
            <ProjectCard key={p.num} project={p} index={i} />
          ))}
        </div>

        {/* Ghost cards */}
        {filter === 'Tous' && ghosts.length > 0 && (
          <div>
            <p style={{ fontSize:'0.58rem', fontWeight:700, letterSpacing:'3px', textTransform:'uppercase', color:'var(--muted-a)', opacity:0.28, marginBottom:'1.4rem' }}>
              En cours · Non divulgués
            </p>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(min(100%, 420px), 1fr))', gap:'clamp(1.5rem,3vw,3.5rem)' }}>
              {ghosts.map((p, i) => <GhostCard key={p.num} project={p} index={filtered.length + i} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
