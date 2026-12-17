import { useEffect, useReducer, useRef, useState } from 'react'
import { config } from '../../lib/config'
import type { PrizeCtx } from '../../lib/prize'
import { sfx } from '../../lib/sfx'
import { useStored } from '../../lib/storage'
import { Mascot } from '../../components/Mascot'
import { TimerBar } from '../../components/TimerBar'
import { CONTENIDO } from '../../data/catering'
import { crearEstado, dia, globo, opcionesVisibles, paso, tarjetaActual, type Accion, type Estado } from './engine'
import type { ConfigCatering } from './tipos'
import { Calendario } from './components/Calendario'
import { Escena } from './components/Escena'
import { Resultado } from './components/Resultado'
import { Emergencias, Interrupcion } from './components/Interrupcion'
import { Notificaciones } from './components/Notificaciones'
import { Intro } from './components/Intro'
import { musica } from './musica'
import './catering.css'

// En desarrollo, ?catering_s=20 acorta la partida para probar el final sin esperar los 2 minutos.
const segundosDev = import.meta.env.DEV ? Number(new URLSearchParams(window.location.search).get('catering_s')) || 0 : 0
const CFG: ConfigCatering = segundosDev ? { ...config.games.catering, gameSeconds: segundosDev } : config.games.catering

type Pantalla = 'intro' | 'jugando' | 'fin'

export function CateringGame({ onPrize }: { onPrize: (c: PrizeCtx) => void }) {
  const [pantalla, setPantalla] = useState<Pantalla>('intro')
  const [partida, setPartida] = useState(0)
  const [final, setFinal] = useState<Estado | null>(null)
  const [conMusica, setConMusica] = useStored<boolean>('catering-musica', true)

  const empezar = () => {
    sfx.click()
    setFinal(null)
    setPartida((n) => n + 1)
    setPantalla('jugando')
  }

  if (pantalla === 'intro') return <Intro segundos={CFG.gameSeconds} dias={CFG.days} premio={CFG.prizeMinScore} musica={conMusica} onMusica={setConMusica} onStart={empezar} />
  if (pantalla === 'fin' && final) return <Resultado estado={final} onAgain={empezar} onPrize={onPrize} />
  return <Partida key={partida} conMusica={conMusica} onMusica={setConMusica} onFin={(s) => { setFinal(s); setPantalla('fin') }} />
}

// ---------- partida ----------

const reducer = (s: Estado, a: Accion) => paso(s, a, CONTENIDO, CFG)

function Partida({ conMusica, onMusica, onFin }: { conMusica: boolean; onMusica: (m: boolean) => void; onFin: (s: Estado) => void }) {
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
  useEffect(() => {
    if (!conMusica || fin) return
    musica.start()
    return () => musica.stop()
  }, [conMusica, fin])
  useEffect(() => {
    musica.setPanico(panico)
  }, [panico])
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
        <button
          className="icon-btn"
          title={conMusica ? 'Apagar música' : 'Prender música'}
          aria-label={conMusica ? 'Apagar música' : 'Prender música'}
          aria-pressed={conMusica}
          onClick={(e) => { e.currentTarget.blur(); onMusica(!conMusica) }}
        >
          {conMusica ? '🎵' : '🔕'}
        </button>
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
