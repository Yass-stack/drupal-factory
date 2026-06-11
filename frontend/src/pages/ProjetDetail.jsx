import { useParams, Link, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useContext, useState, useEffect } from 'react'
import { ThemeCtx } from '../App'
import { getProjectBySlug, sluggedProjects } from '../data/projects'

/* ── Sub-nav ─────────────────────────────────────────────────── */
function SubNav({ accentColor }) {
  const { isDark, toggle } = useContext(ThemeCtx)
  /* Background explicitement lié au thème — pas de rgb trick non défini */
  const navBg = isDark ? 'rgba(17,17,17,0.92)' : 'rgba(242,240,236,0.92)'
  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 500,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '1rem clamp(1rem,4vw,3rem)',
      background: navBg,
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      borderBottom: '1px solid var(--border-a)',
    }}>
      <Link to="/projets" style={{ display:'flex', alignItems:'center', gap:'0.5rem', textDecoration:'none', color:'var(--muted-a)', fontSize:'0.7rem', letterSpacing:'0.05em', cursor: 'pointer' }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
          <path d="M19 12H5M5 12l7-7M5 12l7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Projets
      </Link>
      <Link to="/" style={{ textDecoration:'none', color:'var(--muted-a)', fontSize:'0.72rem', letterSpacing:'3px', textTransform:'uppercase', fontFamily:'var(--font-display)', cursor: 'pointer', opacity:0.5 }}>
        YW
      </Link>
      <button
        onClick={toggle}
        aria-label="Changer le thème"
        className={`theme-toggle${!isDark ? ' active' : ''}`}
        style={{ cursor: 'pointer' }}
      />
    </nav>
  )
}

/* ── Palette interactive ─────────────────────────────────────── */
function PaletteSwatches({ palette }) {
  const { isDark } = useContext(ThemeCtx)
  const [active, setActive] = useState(null)
  return (
    <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', marginTop:'1rem' }}>
      {palette.map((c, i) => (
        <motion.div key={c.hex}
          whileHover={{ y: -6, scale: 1.04 }}
          transition={{ duration: 0.25 }}
          onMouseEnter={() => setActive(i)}
          onMouseLeave={() => setActive(null)}
          style={{ cursor: 'pointer', flex:'1 1 100px', minWidth:90, maxWidth:160 }}
        >
          <div style={{ height:64, borderRadius:'0.5rem', background:c.hex, border:'1px solid rgba(128,128,128,0.2)', marginBottom:'0.5rem' }} />
          <p style={{ fontSize:'0.72rem', fontWeight:700, color:'var(--txt-a)', marginBottom:'0.1rem' }}>{c.name}</p>
          <p style={{ fontSize:'0.6rem', color:'var(--muted-a)', fontFamily:'monospace', marginBottom:'0.15rem' }}>{c.hex}</p>
          {active === i && (
            <motion.p initial={{ opacity:0, y:4 }} animate={{ opacity:1, y:0 }}
              style={{ fontSize:'0.58rem', color:'var(--muted-a)', lineHeight:1.4 }}>
              {c.desc}
            </motion.p>
          )}
        </motion.div>
      ))}
    </div>
  )
}

/* ── Section label ───────────────────────────────────────────── */
function SL({ children }) {
  return (
    <p style={{ fontSize:'0.6rem', fontWeight:700, letterSpacing:'3px', textTransform:'uppercase', color:'var(--muted-a)', opacity:0.55, marginBottom:'1.2rem' }}>
      {children}
    </p>
  )
}

/* ── Reveal wrapper ──────────────────────────────────────────── */
function Reveal({ children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity:0, y:22 }}
      whileInView={{ opacity:1, y:0 }}
      viewport={{ once:true, margin:'-40px' }}
      transition={{ duration:0.65, delay }}
    >
      {children}
    </motion.div>
  )
}

/* ── Page ─────────────────────────────────────────────────────── */
export default function ProjetDetailPage() {
  const { slug }   = useParams()
  const project    = getProjectBySlug(slug)
  if (!project) return <Navigate to="/projets" replace />

  const idx      = sluggedProjects.findIndex(p => p.slug === slug)
  const prevProj = sluggedProjects[idx - 1] || null
  const nextProj = sluggedProjects[idx + 1] || null
  const isIncoming = !!(project.incoming || project.noImg)

  useEffect(() => {
    const title = `${project.title} — Yassine Watar`
    const desc  = project.longDesc || project.desc
    const canonical = `https://watar.fr/projets/${project.slug}`

    document.title = title

    let metaDesc = document.querySelector('meta[name="description"]')
    if (metaDesc) metaDesc.setAttribute('content', desc)

    let metaOgTitle = document.querySelector('meta[property="og:title"]')
    if (metaOgTitle) metaOgTitle.setAttribute('content', title)

    let metaOgDesc = document.querySelector('meta[property="og:description"]')
    if (metaOgDesc) metaOgDesc.setAttribute('content', desc)

    let metaOgUrl = document.querySelector('meta[property="og:url"]')
    if (metaOgUrl) metaOgUrl.setAttribute('content', canonical)

    let link = document.querySelector('link[rel="canonical"]')
    if (link) link.setAttribute('href', canonical)

    return () => {
      document.title = 'Yassine Watar (Oitahar) — Freelance Webmarketing & Design'
      if (metaDesc) metaDesc.setAttribute('content', 'Yassine Oitahar, alias Yassine Watar — freelance webmarketing & design basé en France. Stratégie digitale, création de sites web et référencement SEO pour PME et startups.')
      if (metaOgTitle) metaOgTitle.setAttribute('content', 'Yassine Watar — Freelance Webmarketing & Design')
      if (metaOgDesc) metaOgDesc.setAttribute('content', 'Freelance webmarketing & design basé en France. Stratégie digitale, création de sites web et référencement SEO pour PME et startups.')
      if (metaOgUrl) metaOgUrl.setAttribute('content', 'https://watar.fr')
      if (link) link.setAttribute('href', 'https://watar.fr')
    }
  }, [project.slug])

  return (
    <div style={{ background:'var(--bg-a)', color:'var(--txt-a)', minHeight:'100vh' }}>
      <SubNav accentColor={project.accent} />

      {/* ── Hero ───────────────────────────────────────────────── */}
      <div style={{
        position:'relative', height:'100vh', overflow:'hidden',
        display:'flex', flexDirection:'column', justifyContent:'flex-end',
        padding:'clamp(1.5rem,5vw,4rem)', paddingTop:'5rem',
      }}>
        {isIncoming || !project.img
          ? <div style={{ position:'absolute', inset:0, background:project.gradient }} />
          : <motion.img src={project.img} alt={project.title}
              initial={{ scale:1.08 }} animate={{ scale:1 }}
              transition={{ duration:1.4, ease:[0.22,1,0.36,1] }}
              style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', display:'block', filter:'brightness(0.4) saturate(0.75)' }} />
        }
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.15) 60%, transparent 100%)' }} />

        <div style={{ position:'relative', zIndex:1 }}>
          <motion.div
            initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.6, delay:0.1 }}
            style={{ display:'flex', gap:'1rem', alignItems:'center', marginBottom:'1.2rem', flexWrap:'wrap' }}
          >
            <span style={{ fontFamily:'var(--font-display)', fontSize:'0.7rem', color:'rgba(255,255,255,0.35)', letterSpacing:'3px' }}>{project.num}</span>
            <span style={{ fontSize:'0.62rem', fontWeight:700, letterSpacing:'2px', textTransform:'uppercase', color:project.accent, background:`${project.accent}25`, border:`1px solid ${project.accent}55`, padding:'0.22rem 0.75rem', borderRadius:'100px' }}>
              {project.category}
            </span>
            <span style={{ fontSize:'0.65rem', color:'rgba(255,255,255,0.3)' }}>{project.year}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }}
            transition={{ duration:0.85, delay:0.18, ease:[0.22,1,0.36,1] }}
            style={{ fontFamily:'var(--font-display)', fontSize:'clamp(2.8rem,9vw,8rem)', lineHeight:0.88, letterSpacing:'-2px', color:'#ffffff', maxWidth:'90vw', marginBottom: project.tagline ? '0.8rem' : '2rem' }}
          >
            {project.title}
          </motion.h1>

          {project.tagline && (
            <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ duration:0.6, delay:0.3 }}
              style={{ fontStyle:'italic', fontSize:'clamp(0.9rem,2vw,1.3rem)', color:project.accent, marginBottom:'1.5rem' }}>
              — {project.tagline}
            </motion.p>
          )}

          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ duration:0.5, delay:0.4 }}
            style={{ display:'flex', gap:'0.4rem', flexWrap:'wrap' }}>
            {project.tags.map(t => (
              <span key={t} style={{ fontSize:'0.62rem', fontWeight:600, color:'rgba(255,255,255,0.55)', background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.15)', padding:'0.22rem 0.7rem', borderRadius:'100px', backdropFilter:'blur(4px)' }}>
                {t}
              </span>
            ))}
          </motion.div>
        </div>

        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.9 }}
          style={{ position:'absolute', bottom:'2rem', right:'clamp(1.5rem,5vw,4rem)', display:'flex', flexDirection:'column', alignItems:'center', gap:'0.4rem' }}>
          <div style={{ width:1, height:48, background:`linear-gradient(to bottom, ${project.accent}, transparent)`, animation:'scrollPulse 2s ease-in-out infinite' }} />
          <style>{`@keyframes scrollPulse { 0%,100%{opacity:0.4} 50%{opacity:1} }`}</style>
        </motion.div>
      </div>

      {/* ── Corps ──────────────────────────────────────────────── */}
      <div style={{ padding:'clamp(4rem,8vw,8rem) clamp(1rem,4vw,3rem)', maxWidth:1100, margin:'0 auto' }}>

        {/* Citation */}
        {project.quote && (
          <Reveal>
            <div style={{ borderLeft:`3px solid ${project.accent}`, paddingLeft:'2rem', marginBottom:'clamp(4rem,7vw,8rem)' }}>
              <p style={{ fontFamily:'var(--font-display)', fontSize:'clamp(1.3rem,3vw,2.6rem)', fontStyle:'italic', fontWeight:300, lineHeight:1.35, color:'var(--txt-a)', maxWidth:680 }}>
                "{project.quote}"
              </p>
            </div>
          </Reveal>
        )}

        {/* Description + fiche */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap:'clamp(2.5rem,5vw,6rem)', marginBottom:'clamp(4rem,7vw,8rem)' }}>
          <Reveal>
            <SL>Description</SL>
            <p style={{ fontSize:'clamp(0.95rem,1.4vw,1.12rem)', lineHeight:1.75, color:'var(--txt-a)', marginBottom:'1.5rem', opacity:0.88 }}>
              {project.longDesc || project.desc}
            </p>
            {project.challenge && (
              <>
                <SL>Défi</SL>
                <p style={{ fontSize:'0.88rem', lineHeight:1.7, color:'var(--muted-a)', marginBottom:'1.5rem' }}>{project.challenge}</p>
              </>
            )}
            {project.result && (
              <>
                <SL>Résultats</SL>
                <p style={{ fontSize:'0.88rem', lineHeight:1.7, color:'var(--muted-a)' }}>{project.result}</p>
              </>
            )}
          </Reveal>

          <Reveal delay={0.1}>
            <SL>Fiche projet</SL>
            <div style={{ display:'flex', flexDirection:'column' }}>
              {[
                { label:'Client',    value: project.title },
                { label:'Catégorie', value: project.category },
                { label:'Année',     value: project.year },
                { label:'Stack',     value: project.tags.join(', ') },
              ].map(({ label, value }) => (
                <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', padding:'0.85rem 0', borderBottom:'1px solid var(--border-a)', gap:'1rem' }}>
                  <span style={{ fontSize:'0.62rem', fontWeight:700, letterSpacing:'2px', textTransform:'uppercase', color:'var(--muted-a)', opacity:0.55, flexShrink:0 }}>{label}</span>
                  <span style={{ fontSize:'0.85rem', color:'var(--txt-a)', textAlign:'right' }}>{value}</span>
                </div>
              ))}
            </div>

            {project.url && (
              <a href={project.url} target="_blank" rel="noreferrer"
                style={{ display:'inline-flex', alignItems:'center', gap:'0.6rem', marginTop:'2rem', cursor: 'pointer', fontSize:'0.75rem', fontWeight:700, color:'var(--bg-a)', background:project.accent, padding:'0.7rem 1.4rem', borderRadius:'100px', textDecoration:'none', transition:'opacity 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.opacity='0.82'}
                onMouseLeave={e => e.currentTarget.style.opacity='1'}>
                Voir le site en ligne ↗
              </a>
            )}
          </Reveal>
        </div>

        {/* Cibles */}
        {project.audiences && (
          <div style={{ marginBottom:'clamp(4rem,7vw,8rem)' }}>
            <Reveal>
              <SL>Positionnement · Trois cibles, un seul soin.</SL>
              <p style={{ fontFamily:'var(--font-display)', fontSize:'clamp(1.2rem,2.5vw,2rem)', color:'var(--txt-a)', marginBottom:'2rem', fontStyle:'italic', fontWeight:300, opacity:0.85 }}>
                Le ton change. La méthode reste.
              </p>
            </Reveal>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap:'1rem' }}>
              {project.audiences.map((a, i) => (
                <Reveal key={a.title} delay={i * 0.07}>
                  <div style={{ border:'1px solid var(--border-a)', borderRadius:'0.75rem', padding:'1.4rem' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.8rem' }}>
                      <span style={{ fontStyle:'italic', color:project.accent, fontFamily:'var(--font-display)', fontSize:'0.9rem' }}>{a.num}.</span>
                      <span style={{ fontSize:'0.52rem', fontWeight:700, letterSpacing:'1.5px', textTransform:'uppercase', color:project.accent, background:`${project.accent}20`, border:`1px solid ${project.accent}40`, padding:'0.15rem 0.5rem', borderRadius:'100px' }}>
                        {a.tone}
                      </span>
                    </div>
                    <p style={{ fontWeight:700, fontSize:'0.92rem', color:'var(--txt-a)', marginBottom:'0.5rem' }}>{a.title}</p>
                    <div style={{ width:20, height:2, background:`${project.accent}70`, marginBottom:'0.7rem', borderRadius:2 }} />
                    <p style={{ fontSize:'0.8rem', color:'var(--muted-a)', lineHeight:1.6 }}>{a.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        )}

        {/* Palette */}
        {project.palette && (
          <div style={{ marginBottom:'clamp(4rem,7vw,8rem)' }}>
            <Reveal>
              <SL>Palette de couleurs</SL>
              <PaletteSwatches palette={project.palette} />
            </Reveal>
          </div>
        )}

        {/* Typographie */}
        {project.typography && (
          <div style={{ marginBottom:'clamp(4rem,7vw,8rem)' }}>
            <Reveal><SL>Typographie</SL></Reveal>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap:'1.5rem' }}>
              {project.typography.map((t, i) => (
                <Reveal key={t.name} delay={i * 0.1}>
                  <div style={{ borderTop:`2px solid ${project.accent}`, paddingTop:'1.2rem' }}>
                    <p style={{ fontSize:'clamp(1.6rem,2.8vw,2.6rem)', fontFamily: t.name === 'Fraunces' ? 'Georgia, serif' : 'inherit', fontWeight:300, color:'var(--txt-a)', marginBottom:'0.5rem', lineHeight:1.1 }}>
                      {t.name}.
                    </p>
                    <p style={{ fontSize:'0.65rem', fontWeight:700, letterSpacing:'2px', textTransform:'uppercase', color:project.accent, fontStyle:'italic', marginBottom:'0.4rem' }}>{t.role}</p>
                    <p style={{ fontSize:'0.72rem', color:'var(--muted-a)' }}>{t.weights}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        )}

        {/* Livrables */}
        {project.deliverables && (
          <div style={{ marginBottom:'clamp(4rem,7vw,8rem)' }}>
            <Reveal>
              <SL>Livrables</SL>
              <div style={{ display:'flex', flexDirection:'column' }}>
                {project.deliverables.map((d, i) => (
                  <motion.div key={d}
                    initial={{ opacity:0, x:-14 }}
                    whileInView={{ opacity:1, x:0 }}
                    viewport={{ once:true }}
                    transition={{ duration:0.45, delay: i * 0.06 }}
                    style={{ display:'flex', alignItems:'center', gap:'1rem', padding:'0.85rem 0', borderBottom:'1px solid var(--border-a)' }}
                  >
                    <span style={{ width:6, height:6, borderRadius:'50%', background:project.accent, flexShrink:0 }} />
                    <span style={{ fontSize:'0.9rem', color:'var(--txt-a)' }}>{d}</span>
                    <span style={{ marginLeft:'auto', fontSize:'0.6rem', color:'var(--muted-a)', opacity:0.4 }}>✓</span>
                  </motion.div>
                ))}
              </div>
            </Reveal>
          </div>
        )}

        {/* Galerie */}
        <Reveal>
          <div style={{ marginBottom:'clamp(4rem,7vw,8rem)' }}>
            <SL>Galerie</SL>
            {isIncoming ? (
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap:'1rem' }}>
                {[1,2,3].map(i => (
                  <div key={i} style={{ paddingBottom:'66%', position:'relative', borderRadius:'0.6rem', overflow:'hidden', background:project.gradient, opacity: i === 1 ? 1 : i === 2 ? 0.6 : 0.3 }}>
                    <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <span style={{ fontSize:'0.55rem', fontWeight:700, letterSpacing:'2.5px', textTransform:'uppercase', color:'rgba(255,255,255,0.5)' }}>
                        {i === 1 ? 'Image principale' : `Vue ${i}`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ borderRadius:'0.75rem', overflow:'hidden' }}>
                <img src={project.img} alt={project.title} style={{ width:'100%', display:'block', objectFit:'cover', maxHeight:'60vh' }} />
              </div>
            )}
          </div>
        </Reveal>

        {/* Prev / Next */}
        <div style={{ borderTop:'1px solid var(--border-a)', paddingTop:'3rem', display:'flex', justifyContent:'space-between', gap:'1rem', flexWrap:'wrap' }}>
          {prevProj ? (
            <Link to={`/projets/${prevProj.slug}`} style={{ textDecoration:'none', cursor: 'pointer', flex:1 }}>
              <p style={{ fontSize:'0.6rem', fontWeight:700, letterSpacing:'2.5px', textTransform:'uppercase', color:'var(--muted-a)', opacity:0.4, marginBottom:'0.4rem' }}>← Précédent</p>
              <p style={{ fontFamily:'var(--font-display)', fontSize:'clamp(1rem,2vw,1.55rem)', color:'var(--txt-a)', letterSpacing:'-0.5px' }}>{prevProj.title}</p>
            </Link>
          ) : <div style={{ flex:1 }} />}

          {nextProj ? (
            <Link to={`/projets/${nextProj.slug}`} style={{ textDecoration:'none', cursor: 'pointer', flex:1, textAlign:'right' }}>
              <p style={{ fontSize:'0.6rem', fontWeight:700, letterSpacing:'2.5px', textTransform:'uppercase', color:'var(--muted-a)', opacity:0.4, marginBottom:'0.4rem' }}>Suivant →</p>
              <p style={{ fontFamily:'var(--font-display)', fontSize:'clamp(1rem,2vw,1.55rem)', color:'var(--txt-a)', letterSpacing:'-0.5px' }}>{nextProj.title}</p>
            </Link>
          ) : (
            <Link to="/projets" style={{ textDecoration:'none', cursor: 'pointer', flex:1, textAlign:'right' }}>
              <p style={{ fontSize:'0.6rem', fontWeight:700, letterSpacing:'2.5px', textTransform:'uppercase', color:'var(--muted-a)', opacity:0.4, marginBottom:'0.4rem' }}>Tous les projets →</p>
              <p style={{ fontFamily:'var(--font-display)', fontSize:'clamp(1rem,2vw,1.55rem)', color:'var(--txt-a)', letterSpacing:'-0.5px' }}>Voir la sélection</p>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
