import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { config } from '../../lib/config'
import type { PrizeCtx } from '../../lib/prize'
import { joinUrl, newRoomCode, openRoom, realtimeMode, type Room, type RoomStatus } from '../../lib/realtime'
import { sfx } from '../../lib/sfx'
import { burst, party } from '../../lib/fx'
import { emitBugle } from '../../lib/bugle/bus'
import { Mascot } from '../../components/Mascot'
import { PRODUCTOS } from '../../data/precio/productos'
import {
  crearEstado, elegirProductos, paso, premio, ranking, rondasJugadas, soles, todosApostaron, vista,
  type Accion, type ConfigPrecio, type Estado, type Jugador, type ResultadoRonda,
} from './engine'
import { Recta } from './Recta'
import { Avatar, CuentaSoles, ProductoArte } from './ui'
import { ordinal, useNow } from './hooks'
import './precio.css'

const cfg = config.games.precio as ConfigPrecio & { autoNextSeconds: number }

/** Un celular cuenta como conectado si habló hace menos de esto. */
const VIVO_MS = 9000

// Etapas de la revelación
const E_SUSPENSO = 1
const E_BARRIDO = 2
const E_VEREDICTO = 3
const E_PUNTOS = 4

/** Host (laptop) de Precio Justo Tech: sala, rondas, revelación dramática y podio. */
export function PrecioJusto({ onPrize }: { onPrize: (c: PrizeCtx) => void }) {
  const [code, setCode] = useState(() => newRoomCode())
  const [e, setE] = useState<Estado>(crearEstado)
  const [status, setStatus] = useState<RoomStatus>('connecting')
  const [rev, setRev] = useState({ clave: '', etapa: 0 })
  const now = useNow(e.fase === 'apuesta' ? 200 : 1000)

  const dispatch = useCallback((a: Accion) => setE((s) => paso(s, a, cfg)), [])
  const visto = useRef(new Map<string, number>())
  const conectado = useCallback((id: string) => Date.now() - (visto.current.get(id) ?? 0) < VIVO_MS, [])

  const claveRonda = `${e.partida}:${e.ronda}`
  const etapa = e.fase === 'revelacion' && rev.clave === claveRonda ? rev.etapa : 0
  const revelado = e.fase === 'revelacion' && etapa >= E_VEREDICTO

  // ---------------------------------------------------------------- sala en tiempo real
  const roomRef = useRef<Room | null>(null)
  const snap = useRef({ e, revelado })
  useEffect(() => {
    snap.current = { e, revelado }
  })
  const difundir = useCallback(() => {
    const { e, revelado } = snap.current
    roomRef.current?.send('state', vista(e, cfg, { ahora: Date.now(), revelado, conectado }))
  }, [conectado])

  useEffect(() => {
    const room = openRoom('precio', code)
    roomRef.current = room
    const marca = (from: string) => visto.current.set(from, Date.now())
    const offs = [
      room.on('join', (d, from) => {
        marca(from)
        dispatch({ t: 'unirse', id: from, nombre: (d as { nombre?: unknown } | null)?.nombre })
      }),
      room.on('bid', (d, from) => {
        marca(from)
        const o = (d ?? {}) as { ronda?: unknown; monto?: unknown }
        dispatch({ t: 'apostar', id: from, ronda: o.ronda, monto: o.monto })
      }),
      room.on('ping', (_d, from) => marca(from)),
      room.on('hola', (_d, from) => {
        marca(from)
        difundir()
      }),
      room.onStatus(setStatus),
    ]
    const latido = setInterval(difundir, 2000)
    return () => {
      clearInterval(latido)
      offs.forEach((off) => off())
      room.close()
      roomRef.current = null
    }
  }, [code, dispatch, difundir])

  useEffect(() => {
    difundir()
  }, [e, revelado, difundir])

  // ---------------------------------------------------------------- sonidos de sala
  const prev = useRef({ jugadores: 0, apuestas: 0 })
  useEffect(() => {
    const nj = e.jugadores.length
    const na = Object.keys(e.apuestas).length
    if (nj > prev.current.jugadores) sfx.notif()
    if (e.fase === 'apuesta' && na > prev.current.apuestas) sfx.click()
    prev.current = { jugadores: nj, apuestas: na }
  }, [e.jugadores.length, e.apuestas, e.fase])

  // ---------------------------------------------------------------- apuestas: reloj y cierre
  const restante = e.fase === 'apuesta' ? Math.max(0, e.cierre - now) : 0
  useEffect(() => {
    if (e.fase === 'apuesta') dispatch({ t: 'tick', ahora: now })
  }, [now, e.fase, dispatch])
  const seg = Math.ceil(restante / 1000)
  useEffect(() => {
    if (e.fase === 'apuesta' && seg > 0 && seg <= 5) sfx.tick()
  }, [seg, e.fase])
  const todos = todosApostaron(e, conectado)
  useEffect(() => {
    if (!todos) return
    const t = setTimeout(() => dispatch({ t: 'cerrar' }), 900)
    return () => clearTimeout(t)
  }, [todos, dispatch])

  // ---------------------------------------------------------------- revelación por etapas
  const timers = useRef<number[]>([])
  const efectosHechos = useRef('')
  const aplicarEtapa = useCallback((clave: string, n: number, r: ResultadoRonda, jugadores: Jugador[]) => {
    setRev({ clave, etapa: n })
    if (n === E_BARRIDO) sfx.whoosh()
    if (n >= E_VEREDICTO && efectosHechos.current !== clave) {
      efectosHechos.current = clave
      const exacto = r.filas.some((f) => f.exacto)
      if (r.nadieAposto) sfx.lose()
      else if (r.todosPasados) {
        sfx.error()
        setTimeout(() => sfx.lose(), 350)
      } else {
        if (r.filas.some((f) => f.pasado)) sfx.error()
        setTimeout(() => (exacto ? sfx.dorado() : sfx.win()), 250)
        if (exacto) party()
        else burst()
      }
      const nombres = r.ganadores.map((id) => jugadores.find((j) => j.id === id)?.nombre ?? '¿?')
      const pasados = r.filas.filter((f) => f.pasado).length
      const mejor = r.filas.find((f) => f.ganador)
      const producto = e.productos[r.ronda]
      emitBugle({
        type: 'precio_ronda',
        producto: producto?.nombre ?? r.productoId,
        precio: r.precio,
        ganador: nombres.length ? nombres.join(' y ') : undefined,
        detalle: r.nadieAposto
          ? 'nadie apostó'
          : `${mejor ? `apostó ${soles(mejor.monto!)}${mejor.exacto ? ', ¡precio justo!' : ''}; ` : ''}${pasados} de ${r.filas.filter((f) => f.monto !== null).length} se pasaron`,
      })
    }
    if (n === E_PUNTOS) sfx.click()
  }, [e.productos])

  useEffect(() => {
    if (e.fase !== 'revelacion' || !e.resultado) return
    const r = e.resultado
    const jugadores = e.jugadores
    const n = r.filas.filter((f) => f.monto !== null).length
    const t1 = 700 + n * 220 + 400
    const t2 = t1 + 1800
    const t3 = t2 + 1200
    const t4 = t3 + 1500
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
    at(0, () => setRev({ clave: claveRonda, etapa: 0 }))
    for (let k = 0; k < n; k++) at(700 + k * 220, () => sfx.key())
    at(t1, () => aplicarEtapa(claveRonda, E_SUSPENSO, r, jugadores))
    // redoble: golpes cada vez más seguidos
    for (let k = 0; k < 14; k++) at(t1 + 1750 * Math.sqrt(k / 14), () => sfx.tick())
    at(t2, () => aplicarEtapa(claveRonda, E_BARRIDO, r, jugadores))
    at(t3, () => aplicarEtapa(claveRonda, E_VEREDICTO, r, jugadores))
    at(t4, () => aplicarEtapa(claveRonda, E_PUNTOS, r, jugadores))
    const mios = timers.current
    return () => {
      mios.forEach(clearTimeout)
      timers.current = []
    }
    // solo al entrar a la revelación de cada ronda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [e.fase, claveRonda])

  const saltarRevelacion = useCallback(() => {
    if (e.fase !== 'revelacion' || !e.resultado) return
    timers.current.forEach(clearTimeout)
    timers.current = []
    aplicarEtapa(claveRonda, E_PUNTOS, e.resultado, e.jugadores)
  }, [e.fase, e.resultado, e.jugadores, claveRonda, aplicarEtapa])

  // ---------------------------------------------------------------- avanzar
  const siguiente = useCallback(() => {
    sfx.click()
    dispatch({ t: 'siguiente', ahora: Date.now() })
  }, [dispatch])

  // avance automático tras la revelación (por si el facilitador está ocupado); se cuenta por ronda
  const [auto, setAuto] = useState({ clave: '', t: 0 })
  useEffect(() => {
    if (etapa === E_PUNTOS) setAuto({ clave: claveRonda, t: Date.now() })
  }, [etapa, claveRonda])
  const autoRestante = cfg.autoNextSeconds > 0 && etapa === E_PUNTOS && auto.clave === claveRonda
    ? Math.max(0, cfg.autoNextSeconds - Math.floor((now - auto.t) / 1000))
    : null
  useEffect(() => {
    if (autoRestante === 0) siguiente()
  }, [autoRestante, siguiente])

  const recientes = useRef<string[]>([])
  const empezar = useCallback(() => {
    if (e.fase !== 'lobby' || !e.jugadores.length) return
    const productos = elegirProductos(PRODUCTOS, cfg.rounds, Math.random, cfg.trapChance, recientes.current)
    recientes.current = [...productos.map((p) => p.id), ...recientes.current].slice(0, 15)
    sfx.ok()
    dispatch({ t: 'empezar', productos, ahora: Date.now() })
  }, [e.fase, e.jugadores.length, dispatch])

  // ---------------------------------------------------------------- final
  const finalHecho = useRef(0)
  useEffect(() => {
    if (e.fase !== 'final' || finalHecho.current === e.partida) return
    finalHecho.current = e.partida
    const pr = premio(e, cfg)
    const top = ranking(e)[0]
    if (pr.gira) {
      sfx.win()
      party()
    } else sfx.lose()
    if (top) emitBugle({ type: 'precio_final', ganador: pr.ganadores.map((j) => j.nombre).join(' y ') || top.jugador.nombre, jugadores: e.jugadores.length, puntos: top.jugador.puntos })
  }, [e])

  // ---------------------------------------------------------------- teclado
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== 'Enter' || ev.repeat) return
      const tag = (ev.target as HTMLElement | null)?.tagName
      if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'A') return
      if (e.fase === 'lobby') empezar()
      else if (e.fase === 'revelacion') {
        if (etapa < E_PUNTOS) saltarRevelacion()
        else siguiente()
      } else return
      ev.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [e.fase, etapa, empezar, saltarRevelacion, siguiente])

  const salaNueva = () => {
    sfx.click()
    setE(crearEstado())
    visto.current.clear()
    setCode(newRoomCode())
  }

  const url = joinUrl('precio', code)
  const estadoSala = (
    <span className={`pj-status ${status}`} title={realtimeMode === 'local' ? 'Modo local: solo pestañas de este navegador' : 'En línea'}>
      {status === 'online' ? (realtimeMode === 'local' ? '🧪 modo local' : '🟢 en línea') : status === 'connecting' ? '⏳ conectando…' : '🔴 sin conexión'}
    </span>
  )

  if (e.fase === 'lobby') {
    return <Lobby e={e} code={code} url={url} conectado={conectado} estadoSala={estadoSala} onStart={empezar} onKick={(id) => dispatch({ t: 'expulsar', id })} onNewRoom={salaNueva} />
  }
  if (e.fase === 'apuesta') {
    return <Apuesta e={e} code={code} url={url} restante={restante} conectado={conectado} estadoSala={estadoSala} onClose={() => dispatch({ t: 'cerrar' })} onKick={(id) => dispatch({ t: 'expulsar', id })} />
  }
  if (e.fase === 'revelacion' && e.resultado) {
    return <Revelacion e={e} r={e.resultado} etapa={etapa} autoRestante={autoRestante} onSkip={saltarRevelacion} onNext={siguiente} />
  }
  return (
    <Final
      e={e}
      onPrize={(j) => onPrize({ game: 'precio', gameLabel: 'Precio Justo Tech', player: j.nombre, score: `${j.puntos} pts` })}
      onAgain={() => {
        sfx.click()
        dispatch({ t: 'reiniciar' })
      }}
      onNewRoom={salaNueva}
    />
  )
}

// ==================================================================== pantallas

function Lobby(p: {
  e: Estado; code: string; url: string; conectado: (id: string) => boolean; estadoSala: ReactNode
  onStart: () => void; onKick: (id: string) => void; onNewRoom: () => void
}) {
  const { e } = p
  const max = Math.min(cfg.maxPlayers, 10)
  const hostUrl = p.url.replace(/^https?:\/\//, '').replace(/\?.*$/, '')
  return (
    <div className="pj-lobby">
      <div className="card pj-qr-card pop">
        <div className="pj-qr-title">📱 Escanea y juega</div>
        <div className="pj-qr">
          <QRCodeSVG value={p.url} fgColor="#2b2670" level="M" marginSize={1} />
        </div>
        <div className="pj-code-label">código de sala</div>
        <div className="pj-code">{p.code}</div>
        <div className="pj-url">{hostUrl}</div>
      </div>

      <div className="pj-lobby-side">
        <div className="pj-lobby-head">
          <div>
            <h2 className="pj-title">Precio Justo <span className="pj-hl">Tech</span> 🏷️</h2>
            <p className="pj-sub">¿Cuánto cuesta? Apuesta desde tu celular… <b>¡sin pasarte!</b></p>
          </div>
          {p.estadoSala}
        </div>
        <div className="pj-reglas">
          <span className="pj-regla">🤫 Apuestas secretas</span>
          <span className="pj-regla coral">💥 Si te pasas: 0</span>
          <span className="pj-regla sun">👑 El más cerca gana</span>
          <span className="pj-regla lime">🎯 A 2 %: ¡+50!</span>
        </div>

        <div className="card pj-sala">
          <div className="pj-sala-head">
            <h3>Jugadores</h3>
            <span className="pill sun">{e.jugadores.length}/{max}</span>
          </div>
          {e.jugadores.length === 0 ? (
            <div className="pj-vacio">
              <Mascot mood="point" size={110} className="bounce" />
              <span>Esperando valientes… ¡escanea el QR! 👈</span>
            </div>
          ) : (
            <div className="pj-jugadores">
              {e.jugadores.map((j) => (
                <div key={j.id} className={`pj-jugador pop ${p.conectado(j.id) ? '' : 'dormido'}`}>
                  <Avatar i={j.avatar} size={46} />
                  <b>{j.nombre}</b>
                  <button className="pj-kick" title={`Sacar a ${j.nombre}`} aria-label={`Sacar a ${j.nombre}`} onClick={() => p.onKick(j.id)}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pj-lobby-foot">
          <button className="btn big sun" disabled={!e.jugadores.length} onClick={p.onStart}>¡Empezar! ⏎</button>
          <div className="col" style={{ gap: 4 }}>
            <span className="muted pj-meta">{cfg.rounds} rondas · {cfg.secondsPerBid} s por apuesta · 1–{max} jugadores</span>
            <button className="link-btn pj-meta" onClick={p.onNewRoom}>🔄 Sala nueva</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Rondas({ actual, total }: { actual: number; total: number }) {
  return (
    <div className="pj-rondas">
      <span className="pj-rondas-txt">Ronda {actual + 1}/{total}</span>
      <span className="pj-dots">
        {Array.from({ length: total }, (_, i) => <i key={i} className={i < actual ? 'hecho' : i === actual ? 'ahora' : ''} />)}
      </span>
    </div>
  )
}

function Apuesta(p: {
  e: Estado; code: string; url: string; restante: number; conectado: (id: string) => boolean; estadoSala: ReactNode
  onClose: () => void; onKick: (id: string) => void
}) {
  const { e } = p
  const prod = e.productos[e.ronda]
  const total = cfg.secondsPerBid * 1000
  const pct = Math.max(0, Math.min(100, (p.restante / total) * 100))
  const listos = e.jugadores.filter((j) => typeof e.apuestas[j.id] === 'number').length
  return (
    <div className="pj-apuesta">
      <div className="pj-top">
        <Rondas actual={e.ronda} total={e.productos.length} />
        <div className={`timer pj-timer ${pct < 25 ? 'danger' : pct < 50 ? 'warn' : ''}`}>
          <div style={{ width: `${pct}%` }} />
          <span>{Math.ceil(p.restante / 1000)} s</span>
        </div>
        {p.estadoSala}
      </div>

      <div className="pj-apuesta-main">
        <div className="card pj-producto pop" key={prod.id}>
          <ProductoArte key={prod.id} id={prod.id} emoji={prod.emoji} size={290} />
          <div className="pj-producto-info">
            <h2 className="pj-producto-nombre">{prod.nombre}</h2>
            <div className="pj-specs">
              {prod.specs.map((s) => <span key={s} className="pj-spec">{s}</span>)}
            </div>
            <div className="pj-etiqueta wiggle">S/ ¿?</div>
          </div>
        </div>

        <div className="pj-apuesta-side">
          <div className="pj-cta">
            <span className="pj-cta-ico bounce">📱</span>
            <span>¿Cuánto cuesta? <b>¡Apuesta en tu celular!</b></span>
          </div>
          <div className="card pj-sala compact">
            <div className="pj-sala-head">
              <h3>{listos}/{e.jugadores.length} ya apostaron</h3>
            </div>
            <div className="pj-jugadores">
              {e.jugadores.map((j) => {
                const ok = typeof e.apuestas[j.id] === 'number'
                const vivo = p.conectado(j.id)
                return (
                  <div key={j.id} className={`pj-jugador ${ok ? 'listo' : ''} ${vivo ? '' : 'dormido'}`}>
                    <Avatar i={j.avatar} size={40} className={ok ? 'pop' : ''} />
                    <b>{j.nombre}</b>
                    <span className="pj-estado">{ok ? '✅' : vivo ? <span className="pj-pensando"><i /><i /><i /></span> : '📵'}</span>
                    <button className="pj-kick" title={`Sacar a ${j.nombre}`} aria-label={`Sacar a ${j.nombre}`} onClick={() => p.onKick(j.id)}>✕</button>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="pj-tarde">
            <div className="pj-tarde-qr"><QRCodeSVG value={p.url} fgColor="#2b2670" level="M" marginSize={1} /></div>
            <div>
              <b>¿Llegaste tarde?</b>
              <div>Entra con el código <span className="pj-code-sm">{p.code}</span></div>
            </div>
            <button className="btn white sm" onClick={p.onClose}>Cerrar apuestas ⏩</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Revelacion(p: { e: Estado; r: ResultadoRonda; etapa: number; autoRestante: number | null; onSkip: () => void; onNext: () => void }) {
  const { e, r, etapa } = p
  const prod = e.productos[e.ronda]
  const porId = new Map(e.jugadores.map((j) => [j.id, j]))
  const ganadores = r.ganadores.map((id) => porId.get(id)?.nombre ?? '¿?')
  const exacto = r.filas.some((f) => f.exacto && f.ganador)
  const ultima = e.ronda + 1 >= e.productos.length
  const veredicto = etapa >= E_VEREDICTO

  let titular: ReactNode = '¡Apuestas cerradas! 🔒'
  let clase = ''
  if (etapa === E_SUSPENSO) titular = <>El precio real es<span className="pj-puntos-susp">…</span> 🥁</>
  if (etapa === E_BARRIDO) titular = '¡Ahí está! 👀'
  if (veredicto) {
    if (r.nadieAposto) [titular, clase] = ['😴 Nadie apostó. Bugle se lo lleva gratis.', 'bad']
    else if (r.todosPasados) [titular, clase] = ['💥 ¡Todos se pasaron! Nadie gana la ronda', 'bad']
    else if (exacto) [titular, clase] = [`🎯 ¡PRECIO JUSTO! ${ganadores.join(' y ')}`, 'gold']
    else [titular, clase] = [`👑 ¡Gana ${ganadores.join(' y ')}!`, 'ok']
  }

  const filasPuntos = [...r.filas].sort((a, b) => b.puntos - a.puntos)
  return (
    <div className="pj-rev">
      <div className="pj-rev-head">
        <div className="pj-rev-prod">
          <ProductoArte key={prod.id} id={prod.id} emoji={prod.emoji} size={92} />
          <div>
            <Rondas actual={e.ronda} total={e.productos.length} />
            <h2 className="pj-rev-nombre">{prod.nombre}</h2>
          </div>
        </div>
        <div className={`pj-precio-real ${etapa >= E_BARRIDO ? 'pop sun' : 'wiggle'}`}>
          {etapa >= E_BARRIDO ? <CuentaSoles valor={r.precio} ms={1000} /> : 'S/ ¿?'}
        </div>
      </div>

      <div className={`pj-titular ${clase} ${veredicto ? 'pop' : ''}`} key={`${etapa >= E_VEREDICTO}-${etapa === E_SUSPENSO}`}>{titular}</div>

      <Recta filas={r.filas} jugadores={e.jugadores} precio={r.precio} etapa={etapa} />

      {etapa >= E_PUNTOS ? (
        <div className="pj-rev-foot pop">
          <div className="pj-dato">
            <span className="pj-dato-tag">💡 Dato</span>
            {prod.dato}
          </div>
          <div className="pj-ganados">
            {filasPuntos.map((f) => {
              const j = porId.get(f.id)
              if (!j) return null
              return (
                <span key={f.id} className={`pj-ganado ${f.pasado ? 'over' : f.ganador ? 'win' : ''}`}>
                  <Avatar i={j.avatar} size={30} />
                  {j.nombre}
                  <b>{f.monto === null ? '😴' : f.pasado ? '0' : `+${f.puntos}`}</b>
                </span>
              )
            })}
          </div>
          <button className="btn big sun" onClick={p.onNext} autoFocus>
            {ultima ? 'Ver podio 🏁' : 'Siguiente ➜'}
            {p.autoRestante !== null && <span className="pj-auto">{p.autoRestante}</span>}
          </button>
        </div>
      ) : (
        <div className="pj-rev-foot">
          <span className="muted">Enter para saltar la animación</span>
          <button className="btn white sm" onClick={p.onSkip}>Saltar ⏭</button>
        </div>
      )}
    </div>
  )
}

function Final(p: { e: Estado; onPrize: (j: Jugador) => void; onAgain: () => void; onNewRoom: () => void }) {
  const { e } = p
  const rk = ranking(e)
  const pr = premio(e, cfg)
  const podio = rk.slice(0, 3)
  const resto = rk.slice(3)
  // orden visual: 2.º, 1.º, 3.º
  const visual = [podio[1], podio[0], podio[2]].filter(Boolean)
  const alturas = [150, 210, 110]
  const solo = e.jugadores.length === 1 ? e.jugadores[0] : null
  const promedio = solo ? Math.round(solo.puntos / rondasJugadas(e, solo)) : 0
  return (
    <div className="pj-final">
      <div className="pj-final-head">
        <Mascot mood={pr.gira ? 'party' : 'sad'} size={110} className="bounce" />
        <h2 className="pj-title">{pr.gira ? (solo ? '¡Ojo de tasador! 🧐' : '¡Tenemos ganador! 🏆') : 'Se acabó la subasta 🔨'}</h2>
      </div>

      <div className="pj-podio">
        {visual.map((x) => {
          const idx = podio.indexOf(x)
          return (
            <div key={x.jugador.id} className={`pj-podio-col p${idx + 1}`}>
              {x.puesto === 1 && <span className="pj-corona-big">👑</span>}
              <Avatar i={x.jugador.avatar} size={idx === 0 ? 92 : 70} className={idx === 0 ? 'bounce' : ''} />
              <b className="pj-podio-nombre">{x.jugador.nombre}</b>
              <span className="pill sun">{x.jugador.puntos} pts</span>
              <div className="pj-podio-bloque" style={{ height: alturas[idx] }}>
                <span>{ordinal(x.puesto)}</span>
                <small>{x.victorias} 👑{x.exactos ? ` · ${x.exactos} 🎯` : ''}</small>
              </div>
            </div>
          )
        })}
      </div>

      {resto.length > 0 && (
        <div className="pj-resto">
          {resto.map((x) => (
            <span key={x.jugador.id} className="pj-ganado">
              <b>{ordinal(x.puesto)}</b>
              <Avatar i={x.jugador.avatar} size={30} />
              {x.jugador.nombre}
              <b>{x.jugador.puntos}</b>
            </span>
          ))}
        </div>
      )}

      <div className="row" style={{ justifyContent: 'center' }}>
        {pr.gira && pr.ganadores.map((j) => (
          <button key={j.id} className="btn big sun pop" onClick={() => p.onPrize(j)}>
            🎡 {pr.ganadores.length > 1 ? `${j.nombre}: ` : ''}Girar la ruleta
          </button>
        ))}
        <button className="btn white" onClick={p.onAgain}>🔁 Otra partida</button>
        <button className="btn white sm" onClick={p.onNewRoom}>Sala nueva</button>
      </div>
      {!pr.gira && (
        <span className="muted pj-meta">
          {pr.motivo === 'solo-bajo'
            ? `Promedio de ${promedio} pts por ronda: necesitas ${cfg.prizeMinAvgSolo} para girar. ¡Trae a un pata y compitan!`
            : 'Nadie sumó puntos… Bugle se queda con todo. 🐧'}
        </span>
      )}
      {pr.gira && pr.ganadores.length > 1 && <span className="muted pj-meta">¡Empate perfecto! Giran todos los ganadores.</span>}
    </div>
  )
}
