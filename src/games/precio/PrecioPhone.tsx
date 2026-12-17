import { useCallback, useEffect, useRef, useState } from 'react'
import { clientId, openRoom, type Room } from '../../lib/realtime'
import { sfx } from '../../lib/sfx'
import { burst, party } from '../../lib/fx'
import { config } from '../../lib/config'
import { MAX_NOMBRE, soles, type Vista } from './engine'
import { Avatar } from './ui'
import { ordinal, useNow } from './hooks'
import './precio.css'

const pcfg = config.games.precio as { maxBid?: number; secondsPerBid?: number }
const MAX_BID = pcfg.maxBid ?? 99999
const TOTAL_MS = (pcfg.secondsPerBid ?? 20) * 1000
const SIN_SENAL_MS = 7000
const KEY_NOMBRE = 'dsc-arcade:precio:nombre'

const ss = {
  get: (k: string) => sessionStorage.getItem(k),
  set: (k: string, v: string) => sessionStorage.setItem(k, v),
  del: (k: string) => sessionStorage.removeItem(k),
}

/** Control de celular de Precio Justo: nombre → teclado para apostar → tu resultado. */
export function PrecioPhone({ code }: { code: string }) {
  const me = clientId()
  const [v, setV] = useState<Vista | null>(null)
  const [visto, setVisto] = useState(0)
  const roomRef = useRef<Room | null>(null)
  const now = useNow(v?.fase === 'apuesta' ? 250 : 1000)

  useEffect(() => {
    const room = openRoom('precio', code)
    roomRef.current = room
    const off = room.on<Vista>('state', (d) => {
      if (!d || d.v !== 1) return
      setV(d)
      setVisto(Date.now())
    })
    room.send('hola', {})
    const ping = setInterval(() => room.send('ping', {}), 3000)
    return () => {
      clearInterval(ping)
      off()
      room.close()
      roomRef.current = null
    }
  }, [code])

  const send = useCallback(<T,>(type: string, data: T) => roomRef.current?.send(type, data), [])

  const kJoined = `dsc-arcade:precio:${code}:joined`
  const yo = v?.jugadores.find((j) => j.id === me) ?? null
  const expulsado = !!v?.expulsados.includes(me)
  const sinSenal = !v || now - visto > SIN_SENAL_MS

  // Reingreso automático: si ya me uní a esta sala y el host no me tiene (p. ej. reinició), vuelvo a pedir entrar.
  const ultimoJoin = useRef(0)
  useEffect(() => {
    if (!v || yo || expulsado || v.fase === 'final' || v.lleno) return
    const nombre = ss.get(kJoined)
    if (!nombre || Date.now() - ultimoJoin.current < 1500) return
    ultimoJoin.current = Date.now()
    send('join', { nombre })
  }, [v, yo, expulsado, kJoined, send])

  const unirse = (nombre: string) => {
    sfx.click()
    localStorage.setItem(KEY_NOMBRE, nombre)
    ss.set(kJoined, nombre)
    ultimoJoin.current = Date.now()
    send('join', { nombre })
  }

  let cuerpo
  if (!v) cuerpo = <Cargando texto="Buscando la sala…" />
  else if (expulsado) cuerpo = <Aviso emoji="🚪" titulo="Te sacaron de la sala" texto="Habla con el encargado del stand si fue un error." />
  else if (!yo && v.fase === 'final') cuerpo = <Aviso emoji="🏁" titulo="La partida terminó" texto="Espera a que empiece la siguiente y entras al toque." />
  else if (!yo && v.lleno) cuerpo = <Aviso emoji="🙈" titulo="Sala llena" texto={`Ya hay ${v.maxPlayers} jugadores. ¡Te toca en la próxima!`} />
  else if (!yo) cuerpo = ss.get(kJoined) ? <Cargando texto="Entrando…" /> : <FormNombre onJoin={unirse} />
  else if (v.fase === 'lobby') cuerpo = <Dentro v={v} yo={yo} />
  else if (v.fase === 'apuesta') cuerpo = <Apostar key={`${v.partida}:${v.ronda}`} v={v} yo={yo} code={code} now={now} visto={visto} send={send} />
  else if (v.fase === 'revelacion') cuerpo = v.revelado && v.resultado ? <MiResultado key={`${v.partida}:${v.ronda}`} v={v} me={me} /> : <MiraPantalla v={v} />
  else cuerpo = <MiFinal key={v.partida} v={v} me={me} />

  return (
    <div className="pjp">
      <header className="pjp-head">
        <span>🏷️ <b>Precio Justo</b></span>
        <span className="pjp-sala">sala {code}</span>
        <span className={`pjp-senal ${sinSenal ? 'off' : ''}`} title={sinSenal ? 'Sin señal de la laptop' : 'Conectado'} />
      </header>
      {v && sinSenal && <div className="pjp-banner">📡 Reconectando con la laptop…</div>}
      {yo && (
        <div className="pjp-yo">
          <Avatar i={yo.avatar} size={40} />
          <b>{yo.nombre}</b>
          <span className="pill sun">{yo.puntos} pts</span>
        </div>
      )}
      {cuerpo}
    </div>
  )
}

// ==================================================================== pantallas

function Cargando({ texto }: { texto: string }) {
  return (
    <div className="card center pjp-card">
      <div className="pjp-emoji wiggle">🏷️</div>
      <h2>{texto}</h2>
      <p className="muted" style={{ margin: 0 }}>Si tarda, revisa tu internet o vuelve a escanear el QR.</p>
    </div>
  )
}

function Aviso({ emoji, titulo, texto }: { emoji: string; titulo: string; texto: string }) {
  return (
    <div className="card center pjp-card pop">
      <div className="pjp-emoji">{emoji}</div>
      <h2>{titulo}</h2>
      <p style={{ margin: 0 }}>{texto}</p>
    </div>
  )
}

function FormNombre({ onJoin }: { onJoin: (n: string) => void }) {
  const [nombre, setNombre] = useState(() => localStorage.getItem(KEY_NOMBRE) ?? '')
  const limpio = nombre.replace(/\s+/g, ' ').trim()
  const ok = limpio.length > 0
  return (
    <form
      className="card center pjp-card pop"
      onSubmit={(ev) => {
        ev.preventDefault()
        if (ok) onJoin(limpio)
      }}
    >
      <div className="pjp-emoji bounce">🙋</div>
      <h2>¿Cómo te llamas?</h2>
      <input
        className="input pjp-input"
        value={nombre}
        onChange={(ev) => setNombre(Array.from(ev.target.value).slice(0, MAX_NOMBRE).join(''))}
        placeholder="Tu nombre"
        autoFocus
        autoComplete="nickname"
        enterKeyHint="go"
        aria-label="Tu nombre"
      />
      <span className="muted pjp-small">Máx. {MAX_NOMBRE} letras · sale en la pantalla grande 👀</span>
      <button className="btn big sun pjp-full" disabled={!ok}>¡Entrar! 🚀</button>
    </form>
  )
}

function Dentro({ v, yo }: { v: Vista; yo: Vista['jugadores'][number] }) {
  return (
    <div className="card center pjp-card pop">
      <Avatar i={yo.avatar} size={110} className="bounce" />
      <h2>¡Estás dentro, {yo.nombre}!</h2>
      <p style={{ margin: 0, fontSize: 22 }}>Mira la pantalla grande 👀</p>
      <div className="pjp-mini-lista">
        {v.jugadores.map((j) => <Avatar key={j.id} i={j.avatar} size={34} />)}
      </div>
      <span className="muted pjp-small">{v.jugadores.length} en la sala · el juego empieza cuando el encargado diga</span>
      <div className="pjp-tip">
        <b>¿Cómo se juega?</b> Te mostramos un producto tech. Apuesta cuánto cuesta en soles. El más cercano <b>sin pasarse</b> gana.
      </div>
    </div>
  )
}

/** Teclado numérico grande: entero de hasta 5 cifras y un decimal. */
function Teclado({ valor, setValor, onEnviar }: { valor: string; setValor: (s: string) => void; onEnviar: () => void }) {
  const tecla = useCallback(
    (k: string) => {
      sfx.key()
      if (k === '⌫') return setValor(valor.slice(0, -1))
      if (k === '.') {
        if (valor.includes('.')) return
        return setValor(valor === '' ? '0.' : `${valor}.`)
      }
      const [ent, dec] = valor.split('.')
      if (dec !== undefined) {
        if (dec.length >= 1) return
        return setValor(`${valor}${k}`)
      }
      if (ent === '0') return setValor(k)
      const nuevo = `${ent}${k}`
      if (Number(nuevo) > MAX_BID) return
      setValor(nuevo)
    },
    [valor, setValor],
  )
  // también con teclado físico (útil para probar en compu)
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (/^[0-9]$/.test(ev.key)) tecla(ev.key)
      else if (ev.key === '.' || ev.key === ',') tecla('.')
      else if (ev.key === 'Backspace') tecla('⌫')
      else if (ev.key === 'Enter') onEnviar()
      else return
      ev.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tecla, onEnviar])
  return (
    <div className="pjp-teclado">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'].map((k) => (
        <button key={k} type="button" className={`pjp-tecla ${k === '⌫' ? 'borrar' : ''}`} onClick={() => tecla(k)} aria-label={k === '⌫' ? 'Borrar' : k}>
          {k}
        </button>
      ))}
    </div>
  )
}

function Apostar(p: { v: Vista; yo: Vista['jugadores'][number]; code: string; now: number; visto: number; send: <T>(t: string, d: T) => void }) {
  const { v, yo } = p
  const kBid = `dsc-arcade:precio:${p.code}:bid:${v.partida}:${v.ronda}`
  const [guardada, setGuardada] = useState<number | null>(() => {
    const s = ss.get(kBid)
    return s === null ? null : Number(s)
  })
  const [editando, setEditando] = useState(guardada === null)
  const [valor, setValor] = useState('')
  const restante = Math.max(0, v.msLeft - (p.now - p.visto))
  const pct = Math.min(100, (restante / TOTAL_MS) * 100)

  // si el host aún no registra mi apuesta (mensaje perdido o recarga), la reenvío
  const ultimoEnvio = useRef(0)
  useEffect(() => {
    if (guardada === null || yo.apostado || Date.now() - ultimoEnvio.current < 1500) return
    ultimoEnvio.current = Date.now()
    p.send('bid', { ronda: v.ronda - 1, monto: guardada })
  }, [guardada, yo.apostado, v, p])

  const monto = valor === '' ? null : Number(valor)
  const valido = monto !== null && Number.isFinite(monto) && monto >= 0 && monto <= MAX_BID && !valor.endsWith('.')
  const enviar = useCallback(() => {
    if (!valido || monto === null) return
    sfx.ok()
    navigator.vibrate?.(40)
    ss.set(kBid, String(monto))
    setGuardada(monto)
    setEditando(false)
    ultimoEnvio.current = Date.now()
    p.send('bid', { ronda: v.ronda - 1, monto })
  }, [valido, monto, kBid, p, v.ronda])

  const listos = v.jugadores.filter((j) => j.apostado).length
  return (
    <div className="pjp-apuesta">
      <div className="card pjp-prod">
        <span className="pjp-prod-emoji">{v.producto?.emoji}</span>
        <div>
          <span className="muted pjp-small">Ronda {v.ronda}/{v.total}</span>
          <b className="pjp-prod-nombre">{v.producto?.nombre}</b>
        </div>
      </div>
      <div className={`timer ${pct < 25 ? 'danger' : pct < 50 ? 'warn' : ''}`}>
        <div style={{ width: `${pct}%` }} />
        <span>{Math.ceil(restante / 1000)} s</span>
      </div>

      {editando ? (
        <>
          <div className={`pjp-display ${valor ? '' : 'vacio'}`}>
            <span className="pjp-display-s">S/</span>
            <span className="pjp-display-n">{valor || '0'}</span>
          </div>
          {guardada !== null && <span className="muted pjp-small center">Tu apuesta actual: {soles(guardada)} (se mantiene si no envías otra)</span>}
          <Teclado valor={valor} setValor={setValor} onEnviar={enviar} />
          <div className="row pjp-acciones">
            {guardada !== null && <button className="btn white" onClick={() => setEditando(false)}>Cancelar</button>}
            <button className="btn big sun grow" disabled={!valido} onClick={enviar}>Apostar 🤫</button>
          </div>
        </>
      ) : (
        <div className="card center pjp-card pop">
          <div className="pjp-emoji">🤫</div>
          <span className="muted">Tu apuesta secreta</span>
          <div className="pjp-secreto">{soles(guardada ?? 0)}</div>
          <span className={`pill ${yo.apostado ? 'lime' : ''}`}>{yo.apostado ? '✅ La laptop la recibió' : '📨 Enviando…'}</span>
          <span className="pjp-small">Esperando a los demás… {listos}/{v.jugadores.length}</span>
          <button className="btn white sm" onClick={() => { setValor(''); setEditando(true) }}>✏️ Cambiar</button>
        </div>
      )}
    </div>
  )
}

function MiraPantalla({ v }: { v: Vista }) {
  return (
    <div className="card center pjp-card pop">
      <div className="pjp-emoji wiggle">🥁</div>
      <h2>¡Mira la pantalla!</h2>
      <p style={{ margin: 0 }}>Se viene el precio real de <b>{v.producto?.nombre}</b>…</p>
    </div>
  )
}

function MiResultado({ v, me }: { v: Vista; me: string }) {
  const r = v.resultado!
  const f = r.filas.find((x) => x.id === me)
  const yo = v.jugadores.find((j) => j.id === me)
  const efecto = useRef(false)
  useEffect(() => {
    if (efecto.current || !f) return
    efecto.current = true
    if (f.monto === null) return
    if (f.pasado) {
      sfx.error()
      navigator.vibrate?.([90, 60, 90])
    } else if (f.exacto) {
      sfx.dorado()
      party()
      navigator.vibrate?.([60, 40, 60, 40, 200])
    } else if (f.ganador) {
      sfx.win()
      burst()
      navigator.vibrate?.(200)
    } else sfx.ok()
  }, [f])

  let cls = 'ok'
  let emoji = '👍'
  let titulo = '¡Bien ahí!'
  let detalle = ''
  if (!f) [cls, emoji, titulo, detalle] = ['', '⏳', 'Entraste a mitad de ronda', '¡La próxima va con todo!']
  else if (f.monto === null) [cls, emoji, titulo, detalle] = ['', '😴', 'No apostaste', 'Cero puntos esta ronda. ¡Despierta!']
  else if (f.pasado) [cls, emoji, titulo, detalle] = ['over shake', '💥', '¡TE PASASTE!', `por ${soles(f.monto - r.precio)}${r.todosPasados ? ' · nadie se salvó 😅' : ''}`]
  else if (f.exacto) [cls, emoji, titulo, detalle] = ['gold', '🎯', '¡PRECIO JUSTO!', f.monto === r.precio ? '¡Clavado al sol!' : `a solo ${soles(r.precio - f.monto)}`]
  else if (f.ganador) [cls, emoji, titulo, detalle] = ['win', '👑', '¡Ganaste la ronda!', `te faltaron ${soles(r.precio - f.monto)}`]
  else detalle = `te faltaron ${soles(r.precio - f.monto)}`

  return (
    <div className={`card center pjp-card pjp-res ${cls}`}>
      <div className="pjp-emoji pop">{emoji}</div>
      <h2 className="pjp-res-titulo">{titulo}</h2>
      {detalle && <div className="pjp-res-detalle">{detalle}</div>}
      <div className="pjp-res-tabla">
        <span>Precio real</span><b>{soles(r.precio)}</b>
        {f && f.monto !== null && <><span>Tu apuesta</span><b>{soles(f.monto)}</b></>}
      </div>
      {f && <div className="pjp-res-puntos pop">{f.puntos > 0 ? `+${f.puntos}` : '0'} pts</div>}
      {yo && <span className="pjp-small">Vas {ordinal(yo.puesto)} con {yo.puntos} pts</span>}
      <span className="muted pjp-small">💡 {r.dato}</span>
    </div>
  )
}

function MiFinal({ v, me }: { v: Vista; me: string }) {
  const yo = v.jugadores.find((j) => j.id === me)
  const gana = v.premio.includes(me)
  const hecho = useRef(false)
  useEffect(() => {
    if (hecho.current) return
    hecho.current = true
    if (gana) {
      sfx.win()
      party()
      navigator.vibrate?.([100, 50, 100, 50, 300])
    }
  }, [gana])
  if (!yo) return <Aviso emoji="🏁" titulo="Fin de la partida" texto="¡Gracias por jugar!" />
  return (
    <div className={`card center pjp-card pop ${gana ? 'pjp-res gold' : ''}`}>
      <div className="pjp-puesto">{ordinal(yo.puesto)}</div>
      <h2>{yo.puesto === 1 ? '¡Primer puesto!' : `Quedaste ${yo.puesto}.º de ${v.jugadores.length}`}</h2>
      <div className="pjp-res-puntos">{yo.puntos} pts</div>
      {gana ? (
        <div className="pjp-tip sun"><b>🎡 ¡Ganaste un giro!</b> Ve a la laptop a girar la ruleta.</div>
      ) : (
        <p style={{ margin: 0 }}>{yo.puesto === 1 ? 'Te faltó poquito para el giro. ¡Otra!' : '¡Buena partida! La revancha está a un clic. 💚'}</p>
      )}
      <span className="muted pjp-small">Hecho por DSC PUCP · síguenos para más juegos así</span>
    </div>
  )
}
