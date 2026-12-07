import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { config } from '../../lib/config'
import type { PrizeCtx } from '../../lib/prize'
import { sfx } from '../../lib/sfx'
import { useStored } from '../../lib/storage'
import { Musica } from './musica'
import { Mascot } from '../../components/Mascot'
import { TimerBar } from '../../components/TimerBar'
import { CONTENIDO } from '../../data/catering'
import { JUNTA } from '../../data/catering/personajes'
import { crearEstado, dia, globo, opcionesVisibles, paso, tarjetaActual, type Accion, type Estado } from './engine'
import type { ConfigCatering } from './tipos'
import { Calendario } from './components/Calendario'
import { Escena } from './components/Escena'
import { Resultado } from './components/Resultado'
import { Emergencias, Interrupcion } from './components/Interrupcion'
import { Notificaciones } from './components/Notificaciones'
import './catering.css'

// En desarrollo, ?catering_s=20 acorta la partida para probar el final sin esperar 90 s.
const segundosDev = import.meta.env.DEV ? Number(new URLSearchParams(window.location.search).get('catering_s')) || 0 : 0
const BASE = config.games.catering

export type Modo = 'normal' | 'largo'

/** Config de la partida según la duración elegida. El modo de 2 min pide más puntaje para la ruleta. */
function configDe(modo: Modo): ConfigCatering {
  const cfg: ConfigCatering = modo === 'largo' ? { ...BASE, gameSeconds: BASE.longGameSeconds, prizeMinScore: BASE.longPrizeMinScore } : BASE
  return segundosDev ? { ...cfg, gameSeconds: segundosDev } : cfg
}

type Pantalla = 'intro' | 'jugando' | 'fin'

export function CateringGame({ onPrize }: { onPrize: (c: PrizeCtx) => void }) {
  const [pantalla, setPantalla] = useState<Pantalla>('intro')
  const [partida, setPartida] = useState(0)
  const [final, setFinal] = useState<Estado | null>(null)
  const [modo, setModo] = useStored<Modo>('catering-modo', 'normal')
  const [musica, setMusica] = useStored<boolean>('catering-musica', BASE.music)
  const cfg = useMemo(() => configDe(modo), [modo])

  const empezar = () => {
    sfx.click()
    setFinal(null)
    setPartida((n) => n + 1)
    setPantalla('jugando')
  }

  if (pantalla === 'intro') return <Intro cfg={cfg} modo={modo} setModo={setModo} musica={musica} setMusica={setMusica} onStart={empezar} />
  if (pantalla === 'fin' && final) return <Resultado estado={final} cfg={cfg} onAgain={empezar} onPrize={onPrize} />
  return <Partida key={partida} cfg={cfg} musica={musica} setMusica={setMusica} onFin={(s) => { setFinal(s); setPantalla('fin') }} />
}

// ---------- intro: chat de la junta ----------

const CHAT: { de: string; texto: string }[] = [
  { de: JUNTA.presi, texto: 'ya confirmamos la hackathon' },
  { de: JUNTA.vice, texto: 'para cuándo' },
  { de: JUNTA.presi, texto: 'en 2 semanas' },
  { de: JUNTA.vice, texto: '…' },
  { de: 'Bugle', texto: '🐧 ok nadie entre en pánico' },
]

function Intro({ cfg: CFG, modo, setModo, musica, setMusica, onStart }: { cfg: ConfigCatering; modo: Modo; setModo: (m: Modo) => void; musica: boolean; setMusica: (m: boolean) => void; onStart: () => void }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n >= CHAT.length) return
    const id = window.setTimeout(() => { setN((x) => x + 1); sfx.tick() }, n === 0 ? 250 : 900)
    return () => clearTimeout(id)
  }, [n])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onStart() } }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onStart])
  return (
    <div className="cat-intro">
      <div className="cat-phone card pop">
        <div className="cat-phone-head">💚 DSC Junta <span className="muted">· 3 en línea</span></div>
        <div className="cat-chat">
          {CHAT.slice(0, n).map((m, i) => (
            <div key={i} className={`cat-msg pop ${m.de === JUNTA.presi ? 'yo' : ''}`}>
              <b>{m.de}</b>
              <span>{m.texto}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="center" style={{ gap: 14 }}>
        <h2 style={{ fontSize: 60 }}>¿Y EL CATERING? 🍕</h2>
        <p style={{ margin: 0, maxWidth: 520 }}>Eres el organizador de DSC. Faltan <b>14 días</b> para la hackathon y tienes <b>{CFG.gameSeconds >= 120 ? `${CFG.gameSeconds / 60} minutos` : `${CFG.gameSeconds} segundos`}</b>. Consigue espacio, catering, sponsors, premio, difusión, jurados y permisos.</p>
        <p style={{ margin: 0 }} className="muted">Elige con clic o con las teclas <b>1 2 3</b>. Si no decides, igual pasa el tiempo.</p>
        <p style={{ margin: 0 }}>🎡 Ruleta con <b>{CFG.prizeMinScore}</b> puntos.</p>
        <div className="row cat-modos" role="group" aria-label="Duración">
          <button className={`btn ${modo === 'normal' ? 'sun' : 'white'}`} onClick={() => { sfx.click(); setModo('normal') }}>⚡ {BASE.gameSeconds} s</button>
          <button className={`btn ${modo === 'largo' ? 'sun' : 'white'}`} onClick={() => { sfx.click(); setModo('largo') }}>🐢 {BASE.longGameSeconds / 60} min</button>
          <button className={`btn ${musica ? 'lilac' : 'white'}`} onClick={() => { sfx.click(); setMusica(!musica) }} title="Música de fondo">{musica ? '🎵 Música: sí' : '🔕 Música: no'}</button>
        </div>
        <button className="btn big sun" onClick={onStart} autoFocus>¡A ORGANIZAR! 📋</button>
      </div>
    </div>
  )
}

// ---------- partida ----------

function Partida({ cfg: CFG, musica, setMusica, onFin }: { cfg: ConfigCatering; musica: boolean; setMusica: (m: boolean) => void; onFin: (s: Estado) => void }) {
  const reducer = (st: Estado, a: Accion) => paso(st, a, CONTENIDO, CFG)
  const [s, dispatch] = useReducer(reducer, undefined, () => crearEstado(CONTENIDO, CFG, Date.now()))
  const fin = s.fase === 'fin'

  // Reloj: un tick cada 100 ms con el tiempo real transcurrido.
  useEffect(() => {
    if (fin) return
    const reloj = { last: performance.now() }
    const id = setInterval(() => {
      const now = performance.now()
      dispatch({ type: 'tick', dt: Math.min(0.25, (now - reloj.last) / 1000) })
      reloj.last = now
    }, 100)
    return () => clearInterval(id)
  }, [fin])

  const finRef = useRef(onFin)
  useEffect(() => { finRef.current = onFin })
  useEffect(() => {
    if (!fin) return
    const id = window.setTimeout(() => finRef.current(s), 300)
    return () => clearTimeout(id)
  }, [fin, s])

  // Teclado: 1-2-3 para elegir; en una emergencia 1/Enter atiende y 2/Esc se queda.
  const enInterrupcion = s.fase === 'interrupcion'
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (enInterrupcion) {
        if (e.key === '1' || e.key === 'Enter') { e.preventDefault(); dispatch({ type: 'atender' }) }
        else if (e.key === '2' || e.key === 'Escape') dispatch({ type: 'quedarse' })
        return
      }
      const n = Number(e.key)
      if (n >= 1 && n <= 3) dispatch({ type: 'elegir', i: n - 1 })
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [enInterrupcion])

  useEffect(() => {
    if (enInterrupcion) sfx.vibra()
  }, [enInterrupcion])

  // Sonidos: resultado de la decisión, carta nueva, notificaciones y cuenta regresiva.
  const fb = s.feedback
  const fbSonido = fb ? (fb.anim === 'sello' || fb.anim === 'billete' || fb.anim === 'dorado' ? fb.anim : fb.tipo === 'tiempo' || fb.tipo === 'abandono' ? 'mal' : 'ok') : null
  useEffect(() => {
    if (!fbSonido) return
    if (fbSonido === 'mal') sfx.error()
    else if (fbSonido === 'ok') sfx.ok()
    else sfx[fbSonido]()
  }, [fbSonido, s.turno])
  const cartaId = s.carta?.id
  useEffect(() => {
    if (cartaId) sfx.whoosh()
  }, [cartaId, s.turno])
  const ultimaNotif = s.notifs.at(-1)?.uid ?? 0
  useEffect(() => {
    if (ultimaNotif) sfx.notif()
  }, [ultimaNotif])

  const t = tarjetaActual(s, CONTENIDO)
  const opciones = opcionesVisibles(s, CONTENIDO)
  const d = dia(s, CFG)
  const left = s.carta ? Math.max(0, s.carta.limite - s.carta.transcurrido) : 0
  const interrupcion = s.interrupcion ? CONTENIDO.interrupciones.find((x) => x.id === s.interrupcion!.id) : undefined
  const panico = d > CFG.days - 3

  // Música de fondo: suena mientras dura la partida y se acelera en modo pánico.
  const [player] = useState(() => new Musica())
  useEffect(() => {
    if (!musica || fin) return
    player.start()
    return () => player.stop()
  }, [musica, fin, player])
  useEffect(() => {
    player.setPanico(panico)
  }, [panico, player])
  const urgente = s.fase === 'carta' && left > 0 && left <= 2 ? Math.ceil(left * 2) : 0
  useEffect(() => {
    if (urgente) sfx.tick()
  }, [urgente])
  const emergencias = s.emergencias.map((e) => ({ ...e, titulo: CONTENIDO.interrupciones.find((x) => x.id === e.id)?.titulo ?? e.id }))

  return (
    <div className={`cat-juego ${panico ? 'panico' : ''}`}>
      {panico && <span className="cat-panico wiggle">🔥 MODO PÁNICO 🔥</span>}
      <div className="cat-top">
        <Calendario dia={d} dias={CFG.days} />
        <span className="pill lilac">✨ Aura {s.stats.aura}</span>
        <button className="icon-btn" title={musica ? 'Apagar música' : 'Prender música'} onClick={() => setMusica(!musica)}>{musica ? '🎵' : '🔕'}</button>
        <Mascot mood={s.feedback?.bugle ?? (s.feedback?.tipo === 'abandono' || s.feedback?.tipo === 'tiempo' ? 'sad' : 'think')} size={64} />
      </div>
      <TimerBar left={s.fase === 'carta' ? left : 0} total={s.carta?.limite ?? 1} />
      <Emergencias items={emergencias} onAtender={(id) => dispatch({ type: 'atenderEmergencia', id })} />

      <div className="cat-escena-wrap">
        <Escena estado={s} tarjeta={t} globo={globo(s, CONTENIDO)} />
        {s.fase === 'carta' && <div key={s.turno} className="cat-barrido" aria-hidden />}
      </div>

      <div className="cat-opciones">
        {s.fase === 'carta' && opciones.map((o, i) => (
          <button key={`${s.carta?.id}-${i}`} className={`btn cat-op pop ${o.dorada ? 'dorada' : ''}`} style={{ animationDelay: `${i * 60}ms` }} onClick={() => dispatch({ type: 'elegir', i })}>
            <span className="cat-num">{i + 1}</span>
            <span>{o.texto}</span>
          </button>
        ))}
      </div>

      <Notificaciones items={s.notifs} data={CONTENIDO.notificaciones} onClic={(uid) => { sfx.hint(); dispatch({ type: 'clicNotif', uid }) }} />
      {interrupcion && s.interrupcion && (
        <Interrupcion
          data={interrupcion}
          left={Math.max(0, CFG.interruptSeconds - s.interrupcion.transcurrido)}
          total={CFG.interruptSeconds}
          onAtender={() => dispatch({ type: 'atender' })}
          onQuedarse={() => dispatch({ type: 'quedarse' })}
        />
      )}
      {s.aviso && <div className="toast"><span className="pill sun pop" style={{ fontSize: 24 }}>{s.aviso.texto}</span></div>}
    </div>
  )
}
