import { useState, type ReactNode } from 'react'
import { LOCACIONES } from '../../../data/catering/locaciones'
import { PERSONAJES } from '../../../data/catering/personajes'
import { REPORTE } from '../../../data/catering/reporte'
import { Mascot } from '../../../components/Mascot'
import type { Estado } from '../engine'
import type { Animacion, Pilar, Stat, Tarjeta } from '../tipos'

/** Imagen con lista de respaldos; si ninguna carga, muestra `fallback`. */
function ImgConRespaldo({ srcs, className, fallback }: { srcs: string[]; className?: string; fallback: ReactNode }) {
  const [paso, setPaso] = useState(0)
  if (paso >= srcs.length) return <>{fallback}</>
  return <img key={srcs[paso]} src={srcs[paso]} alt="" className={className} onError={() => setPaso((p) => p + 1)} />
}

/** Fondo de la locación: PNG si existe, si no un degradado con franjas "/". */
export function Fondo({ id, children, className = '' }: { id: string; children?: ReactNode; className?: string }) {
  const loc = LOCACIONES[id] ?? { id, nombre: id, emoji: '📍', color: '#e9f9e7' }
  return (
    <div className={`cat-escena ${className}`} style={{ ['--loc' as string]: loc.color }}>
      <ImgConRespaldo key={id} srcs={[`/catering/locaciones/${id}.png`]} className="cat-fondo-img" fallback={<div className="cat-fondo-ph" aria-hidden><span>{loc.emoji}</span></div>} />
      <span className="pill cat-loc">{loc.emoji} {loc.nombre}</span>
      {children}
    </div>
  )
}

/** Personaje tipo sticker. Usa <id>-reaccion.png / <id>-neutral.png; si no hay, una tarjeta de color con su nombre. */
export function Retrato({ id, reaccion = false, cara, className = '' }: { id: string; reaccion?: boolean; cara?: 'feliz' | 'molesto'; className?: string }) {
  const p = PERSONAJES[id] ?? { id, nombre: id, rol: '', emoji: '🙂', color: '#ffffff' }
  const srcs = reaccion ? [`/catering/personajes/${id}-reaccion.png`, `/catering/personajes/${id}-neutral.png`] : [`/catering/personajes/${id}-neutral.png`]
  const placeholder = (
    <div className={`cat-ph ${cara ?? ''}`} style={{ background: p.color }}>
      <span className="cat-ph-emoji">{p.emoji}</span>
      {reaccion && cara && <span className="cat-ph-cara">{cara === 'feliz' ? '😄' : '😑'}</span>}
      <span className="cat-ph-nombre">{p.nombre}</span>
      <span className="cat-ph-rol">{p.rol}</span>
    </div>
  )
  return (
    <div className={`cat-retrato ${className}`}>
      <ImgConRespaldo key={srcs.join()} srcs={srcs} className="cat-retrato-img" fallback={placeholder} />
    </div>
  )
}

export function Globo({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`cat-globo ${className}`}>{children}</div>
}

// ---------- escena completa de una tarjeta ----------

const ETIQUETA: Record<Stat, string> = {
  ...(Object.fromEntries(Object.entries(REPORTE.pilares).map(([k, v]) => [k, `${v.nombre} ${v.emoji}`])) as Record<Pilar, string>),
  aura: 'Aura ✨',
}

const ANIM: Record<Animacion, ReactNode> = {
  sello: <div className="cat-sello">RESERVADO</div>,
  billete: <div className="cat-anim-billete">💸 S/ 100 <Mascot mood="sad" size={90} /></div>,
  dorado: <div className="cat-anim-dorado">✨ ¡SÍ! ✨</div>,
  pasillo: <div className="cat-anim-pasillo">🧯</div>,
  correo: <div className="cat-anim-correo">✉️ Enviado · Leído: ❌</div>,
}

export function Escena({ estado: s, tarjeta: t, globo }: { estado: Estado; tarjeta: Tarjeta | null; globo: string }) {
  const fb = s.feedback
  if (fb) {
    const efectos = Object.entries(fb.efectos).filter(([, v]) => v) as [Stat, number][]
    return (
      <Fondo id={fb.locacion ?? 'campus'} className={fb.tipo === 'abandono' || fb.tipo === 'tiempo' ? 'shake' : ''}>
        {fb.personaje && <Retrato id={fb.personaje} reaccion cara={fb.cara} className="pop" />}
        <div className="cat-lado">
          <Globo className={`pop resultado ${fb.tipo}`}>{fb.texto}</Globo>
          <div className="cat-stickers">
            {efectos.map(([k, v], i) => (
              <span key={k} className={`cat-sticker pop ${v > 0 ? 'up' : 'down'}`} style={{ animationDelay: `${120 + i * 90}ms`, rotate: `${(i % 2 ? 1 : -1) * (3 + i)}deg` }}>
                {v > 0 ? '+' : ''}{v} {ETIQUETA[k]}
              </span>
            ))}
          </div>
        </div>
        {fb.anim && ANIM[fb.anim]}
      </Fondo>
    )
  }
  if (!t) return <Fondo id="campus" />
  if (t.tipo === 'llamada') return <Zoom estado={s} tarjeta={t} globo={globo} />
  if (t.tipo === 'correo') {
    return (
      <Fondo id={t.locacion}>
        <div className="cat-mail card pop">
          <div className="cat-mail-head">✉️ Nuevo correo</div>
          <p>{globo}</p>
        </div>
      </Fondo>
    )
  }
  const ruteo = t.tipo === 'ruteo'
  const burbujas = t.burbujas ?? []
  const visibles = s.carta ? Math.min(burbujas.length, 1 + Math.floor((s.carta.transcurrido / s.carta.limite) * burbujas.length)) : 0
  return (
    <Fondo id={t.locacion} className={ruteo ? 'ruteo' : ''}>
      {t.personaje && <Retrato key={t.id} id={t.personaje} className="pop" />}
      <div className="cat-lado">
        {t.personaje && <span className="pill cat-quien">{PERSONAJES[t.personaje]?.nombre}</span>}
        {burbujas.length ? (
          burbujas.slice(0, visibles).map((b, i) => <Globo key={i} className="pop">{b}</Globo>)
        ) : (
          <Globo key={t.id} className={`pop ${ruteo ? 'ruteo' : ''} ${t.tipo === 'puerta' ? 'puerta' : ''}`}>{globo}</Globo>
        )}
      </div>
    </Fondo>
  )
}

function Zoom({ estado: s, tarjeta: t, globo }: { estado: Estado; tarjeta: Tarjeta; globo: string }) {
  const muteado = !s.flags.includes('desmuteado')
  return (
    <div className="cat-escena cat-zoom">
      <div className="cat-zoom-bar">🔴 Reunión · Hackathon DSC x {PERSONAJES[t.personaje ?? '']?.nombre ?? 'Sponsor'}</div>
      <div className="cat-zoom-grid">
        <div className="cat-zoom-tile">{t.personaje && <Retrato key={t.id} id={t.personaje} />}</div>
        <div className="cat-zoom-tile yo">
          <span className="cat-zoom-off">📷🚫</span>
          <span className="pill">Tú {muteado ? '🔇' : '🎙️'}</span>
        </div>
      </div>
      <Globo key={t.id} className="pop zoom">{globo}</Globo>
      {muteado && <span className="pill coral cat-mute">🔇 Estás muteado</span>}
    </div>
  )
}
