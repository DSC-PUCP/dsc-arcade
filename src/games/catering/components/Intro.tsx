import { useEffect, useState } from 'react'
import { Mascot, type Mood } from '../../../components/Mascot'
import { sfx } from '../../../lib/sfx'
import { JUNTA, PERSONAJES } from '../../../data/catering/personajes'
import { REPORTE } from '../../../data/catering/reporte'
import { CHAT_INTRO, COMO_SE_JUEGA, ELENCO, HACKATHON, QUE_ES } from '../../../data/catering/tutorial'
import { PILARES } from '../tipos'

/** "120" → "2 minutos"; "90" → "90 segundos". */
const duracion = (s: number) => (s % 60 === 0 ? `${s / 60} ${s === 60 ? 'minuto' : 'minutos'}` : `${s} segundos`)

const PASOS = 3

/**
 * Pantalla 0: el chat de la junta. Pasos 1–3: "¿Cómo se juega?" para quien nunca organizó un evento
 * (qué es una hackathon y sus 7 pilares, las reglas, y a quién te vas a cruzar).
 * Teclado: Enter/→ avanza, ← vuelve, Esc salta directo al juego.
 */
export function Intro({ segundos, dias, premio, musica, onMusica, onStart }: { segundos: number; dias: number; premio: number; musica: boolean; onMusica: (m: boolean) => void; onStart: () => void }) {
  const [paso, setPaso] = useState(0)

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      // Enter/Espacio sobre un botón con foco: que lo resuelva el botón (Saltar, Atrás…).
      const enBoton = e.target instanceof HTMLElement && !!e.target.closest('button')
      if ((e.key === 'Enter' || e.key === ' ') && enBoton) return
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault()
        if (paso >= PASOS) onStart()
        else { sfx.click(); setPaso(paso + 1) }
      } else if (e.key === 'ArrowLeft' && paso > 0) {
        e.preventDefault()
        sfx.click()
        setPaso(paso - 1)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        onStart()
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [paso, onStart])

  const ir = (n: number) => { sfx.click(); setPaso(n) }

  if (paso === 0) return <Portada segundos={segundos} dias={dias} premio={premio} musica={musica} onMusica={onMusica} onTutorial={() => ir(1)} onStart={onStart} />

  const bugle: Record<number, { mood: Mood; texto: string }> = {
    1: { mood: 'point', texto: HACKATHON.bugle },
    2: { mood: 'think', texto: COMO_SE_JUEGA.bugle.replace('{seg}', capitalizar(duracion(segundos))) },
    3: { mood: 'detective', texto: ELENCO.bugle },
  }
  const titulo = paso === 1 ? HACKATHON.titulo : paso === 2 ? COMO_SE_JUEGA.titulo : ELENCO.titulo

  return (
    <div className="cat-tuto card">
      <div className="cat-tuto-head">
        <Mascot key={paso} mood={bugle[paso].mood} size={96} className="pop" />
        <div className="col" style={{ gap: 6, flex: 1 }}>
          <div className="row" style={{ gap: 10, alignItems: 'center' }}>
            <span className="pill sun">Paso {paso} de {PASOS}</span>
            <h2 style={{ margin: 0 }}>{titulo}</h2>
          </div>
          <div key={paso} className="cat-globo pop cat-tuto-globo">{bugle[paso].texto}</div>
        </div>
      </div>

      <div key={paso} className="cat-tuto-cuerpo pop">
        {paso === 1 && <Pilares />}
        {paso === 2 && <Reglas />}
        {paso === 3 && <Elenco premio={premio} />}
      </div>

      <div className="cat-tuto-nav">
        <button className="btn white" onClick={() => ir(paso - 1)}>← Atrás</button>
        <div className="cat-tuto-dots" aria-hidden>
          {Array.from({ length: PASOS }, (_, i) => <span key={i} className={i + 1 === paso ? 'on' : ''} />)}
        </div>
        {paso < PASOS ? (
          <div className="row" style={{ gap: 10 }}>
            <button className="btn white sm" onClick={onStart}>Saltar ⏭️</button>
            <button className="btn big sun" onClick={() => ir(paso + 1)} autoFocus>Siguiente →</button>
          </div>
        ) : (
          <button className="btn big sun" onClick={onStart} autoFocus>¡A ORGANIZAR! 📋</button>
        )}
      </div>
      <small className="muted center">Enter o → para seguir · ← para volver · Esc para saltar</small>
    </div>
  )
}

const capitalizar = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// ---------- pantalla 0: chat de la junta ----------

function Portada({ segundos, dias, premio, musica, onMusica, onTutorial, onStart }: { segundos: number; dias: number; premio: number; musica: boolean; onMusica: (m: boolean) => void; onTutorial: () => void; onStart: () => void }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n >= CHAT_INTRO.length) return
    const id = window.setTimeout(() => { setN((x) => x + 1); sfx.tick() }, n === 0 ? 250 : 900)
    return () => clearTimeout(id)
  }, [n])
  return (
    <div className="cat-intro">
      <div className="cat-phone card pop">
        <div className="cat-phone-head">💚 DSC Junta <span className="muted">· 3 en línea</span></div>
        <div className="cat-chat">
          {CHAT_INTRO.slice(0, n).map((m, i) => (
            <div key={i} className={`cat-msg pop ${m.de === JUNTA.presi ? 'yo' : ''}`}>
              <b>{m.de}</b>
              <span>{m.texto}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="center" style={{ gap: 14 }}>
        <h2 style={{ fontSize: 60 }}>¿Y EL CATERING? 🍕</h2>
        <p style={{ margin: 0, maxWidth: 540 }}>
          Eres el organizador de DSC. Faltan <b>{dias} días</b> para la hackathon y tienes <b>{duracion(segundos)}</b> para conseguirlo todo.
        </p>
        <p style={{ margin: 0 }}>🎡 Ruleta con <b>{premio}</b> puntos.</p>
        <button className="btn big sun" onClick={onTutorial} autoFocus>¿Cómo se juega? 👀</button>
        <button className="btn white" onClick={onStart}>Ya sé jugar, ¡a organizar! ⏭️</button>
        <button className={`btn sm ${musica ? 'lilac' : 'white'}`} aria-pressed={musica} onClick={() => { sfx.click(); onMusica(!musica) }}>
          {musica ? '🎵 Música: sí' : '🔕 Música: no'}
        </button>
      </div>
    </div>
  )
}

// ---------- paso 1: los 7 pilares ----------

function Pilares() {
  return (
    <>
      <p className="cat-tuto-intro">{HACKATHON.intro}</p>
      <div className="cat-tuto-pilares">
        {PILARES.map((p, i) => (
          <div key={p} className="cat-tuto-pilar pop" style={{ animationDelay: `${i * 70}ms`, rotate: `${(i % 2 ? 1 : -1) * 1.5}deg` }}>
            <span className="ico">{REPORTE.pilares[p].emoji}</span>
            <b>{REPORTE.pilares[p].nombre}</b>
            <span>{QUE_ES[p]}</span>
          </div>
        ))}
        <div className="cat-tuto-pilar nota pop" style={{ animationDelay: `${PILARES.length * 70}ms` }}>
          <span className="ico">👀</span>
          <b>{HACKATHON.cierre}</b>
        </div>
      </div>
    </>
  )
}

// ---------- paso 2: reglas ----------

function Reglas() {
  return (
    <div className="cat-tuto-reglas">
      {COMO_SE_JUEGA.reglas.map((r, i) => (
        <div key={r.icono} className="cat-tuto-regla pop" style={{ animationDelay: `${i * 70}ms` }}>
          <span className="ico">{r.icono}</span>
          <span>{r.texto}</span>
        </div>
      ))}
    </div>
  )
}

// ---------- paso 3: elenco ----------

function Elenco({ premio }: { premio: number }) {
  return (
    <>
      <div className="cat-tuto-grupos">
        {ELENCO.grupos.map((g, i) => (
          <section key={g.nombre} className="cat-tuto-grupo pop" style={{ animationDelay: `${i * 90}ms` }}>
            <h3>{g.emoji} {g.nombre}</h3>
            <p>{g.texto}</p>
            <ul>
              {g.ids.map((id) => {
                const p = PERSONAJES[id]
                if (!p) return null
                return (
                  <li key={id}>
                    <span className="ico" style={{ background: p.color }}>{p.emoji}</span>
                    <span className="col" style={{ gap: 0 }}>
                      <b>{p.nombre}</b>
                      <small>{p.rol}</small>
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
      <div className="cat-tuto-final">
        <span>📰 {ELENCO.final}</span>
        <span className="pill sun">🎡 Ruleta con {premio} pts</span>
        <span className="muted">{ELENCO.pista}</span>
      </div>
    </>
  )
}
