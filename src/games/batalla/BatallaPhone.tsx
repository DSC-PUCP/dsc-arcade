import { useEffect, useMemo, useRef, useState } from 'react'
import { clientId, openRoom, type Room } from '../../lib/realtime'
import { sfx } from '../../lib/sfx'
import { burst } from '../../lib/fx'
import { Mascot } from '../../components/Mascot'
import { rival, shipCells, snapShips, type Dir, type Snap, type TeamId } from './engine'
import { EQUIPOS, FINAL, OPCIONES } from '../../data/batalla/textos'
import { Tablero, type ShipView } from './Tablero'
import { coord, iniciales, maskShots, shownEvents, withArms, type Mark } from './vista'
import { son, vibrar } from './sonidos'
import './batalla.css'

const LAST_NAME = 'dsc-arcade:batalla:nombre'
/** Nombre con el que este celular (clientId) entró a la sala: así cada pestaña es un jugador distinto. */
const roomKey = (code: string, me: string) => `dsc-arcade:batalla:sala:${code}:${me}`

/** Control de celular de la Batalla: el host manda el estado; aquí solo se muestran y envían intenciones. */
export function BatallaPhone({ code }: { code: string }) {
  const [me] = useState(clientId)
  const [snap, setSnap] = useState<Snap | null>(null)
  const [recvAt, setRecvAt] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  // Nombre con el que entró a ESTA sala (sobrevive a recargar la pestaña).
  const [joined, setJoined] = useState(() => localStorage.getItem(roomKey(code, me)) ?? '')
  const [draft, setDraft] = useState(() => localStorage.getItem(LAST_NAME) ?? '')
  const [reject, setReject] = useState('')
  const roomRef = useRef<Room | null>(null)
  // El latido manda el nombre para volver a entrar solo tras una recarga; se actualiza en los handlers.
  const joinedRef = useRef(joined)

  useEffect(() => {
    const room = openRoom('batalla', code)
    roomRef.current = room
    const hello = () => room.send('hello', { name: joinedRef.current })
    const offs = [
      room.on<Snap>('state', (s) => {
        if (s?.v !== 1) return
        setSnap(s)
        setRecvAt(Date.now())
      }),
      room.on<{ to: string; reason: string }>('reject', (d) => {
        if (d?.to !== me) return
        setReject(d.reason === 'full' ? 'Los equipos están llenos 😅 Espera la próxima partida.'
          : d.reason === 'kicked' ? 'El facilitador te sacó de la sala 🚪 Si fue un error, vuelve a entrar.'
          : 'Ese nombre no vale, prueba otro.')
        localStorage.removeItem(roomKey(code, me))
        joinedRef.current = ''
        setJoined('')
      }),
    ]
    hello()
    const beat = setInterval(hello, 2500)
    const clock = setInterval(() => setNow(Date.now()), 200)
    const onVis = () => { if (document.visibilityState === 'visible') hello() }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(beat)
      clearInterval(clock)
      document.removeEventListener('visibilitychange', onVis)
      offs.forEach((o) => o())
      room.close()
    }
  }, [code, me])

  const send = (type: string, data: unknown) => roomRef.current?.send(type, data)

  const doJoin = () => {
    const name = draft.replace(/\s+/g, ' ').trim().slice(0, 14)
    if (!name) return
    sfx.click()
    localStorage.setItem(LAST_NAME, name)
    localStorage.setItem(roomKey(code, me), name)
    joinedRef.current = name
    setJoined(name)
    setReject('')
    send('join', { name })
  }

  const mine = snap?.ps.find((p) => p.i === me)
  const stale = snap && now - recvAt > 6000
  const leftMs = snap?.left != null ? Math.max(0, snap.left - (now - recvAt)) : null

  if (!snap) {
    return (
      <div className="card center bt-phone-card">
        <Mascot mood="think" size={110} className="bounce" />
        <h2>Buscando la sala {code}… 📡</h2>
        <p className="muted">Si no conecta, revisa que la laptop tenga el juego abierto.</p>
      </div>
    )
  }

  if (!mine) {
    const waiting = !!joined && !reject
    return (
      <div className="card center bt-phone-card pop">
        <h2 className="bt-title">💣 Batalla de Equipos</h2>
        <p style={{ margin: 0 }}>☀️ Modo Claro vs 🌙 Modo Oscuro</p>
        {waiting ? (
          <p className="pill lime">Entrando como {joined}…</p>
        ) : (
          <form className="col" style={{ width: '100%' }} onSubmit={(e) => { e.preventDefault(); doJoin() }}>
            <label htmlFor="bt-name" style={{ fontWeight: 800 }}>¿Cómo te llamas?</label>
            <input id="bt-name" className="input bt-name-input" value={draft} maxLength={14} autoComplete="nickname" placeholder="Tu nombre" onChange={(e) => setDraft(e.target.value)} />
            <button className="btn big sun" type="submit" disabled={!draft.trim()}>¡Entrar! 🚀</button>
          </form>
        )}
        {reject && <p className="banner bad bt-reject">{reject}</p>}
        {snap.ph !== 'lobby' && !waiting && <p className="muted">La partida ya empezó: entras al equipo con menos gente.</p>}
      </div>
    )
  }

  const t = mine.t
  const eq = EQUIPOS[t]
  return (
    <div className={`bt-phone ${t}`} style={{ ['--team' as string]: eq.color, ['--team-ink' as string]: eq.tinta, ['--team-soft' as string]: eq.suave }}>
      <header className="bt-phone-head">
        <span>{eq.emoji} <b>{eq.nombre}</b></span>
        <span className="bt-phone-me">{mine.n}</span>
        {snap.rd > 0 && snap.ph !== 'end' && <span className="pill">R{snap.rd}/{snap.mr}</span>}
        {leftMs !== null && <span className={`pill ${leftMs < 3500 ? 'coral' : ''}`}>{Math.ceil(leftMs / 1000)} s</span>}
      </header>
      {stale && <div className="banner bad bt-stale">📡 Reconectando con la laptop…</div>}
      <PhoneBody snap={snap} me={me} t={t} leftMs={leftMs} send={send} />
    </div>
  )
}

function PhoneBody({ snap, me, t, leftMs, send }: { snap: Snap; me: string; t: TeamId; leftMs: number | null; send: (type: string, d: unknown) => void }) {
  const mine = snap.ps.find((p) => p.i === me)!
  const mates = snap.ps.filter((p) => p.t === t)
  const ships = snapShips(snap, t)
  const myShip = ships.find((s) => s.owner === me)

  switch (snap.ph) {
    case 'lobby':
      return (
        <div className="card center bt-phone-card pop">
          <h2>¡Estás en {EQUIPOS[t].emoji} {EQUIPOS[t].nombre}!</h2>
          <div className="row" style={{ justifyContent: 'center' }}>
            {mates.map((p) => <span key={p.i} className={`pill ${p.i === me ? 'sun' : ''}`}>{p.n}</span>)}
          </div>
          <Mascot mood="point" size={110} className="bounce" />
          <p style={{ margin: 0 }}>Mira la pantalla: el facilitador da el <b>¡Empezar!</b></p>
          <ul className="bt-phone-rules">
            <li>🖥️ Escondes tu servidor</li>
            <li>🧠 Aciertas → ganas bombas</li>
            <li>💣 Tumbas los servers rivales</li>
            <li>⚡ Cada 3 rondas: cruz</li>
          </ul>
        </div>
      )
    case 'place':
      return <Colocar snap={snap} me={me} t={t} ships={ships} myShip={myShip} send={send} />
    case 'question':
      return <Pregunta snap={snap} me={me} send={send} answered={!!mine.a} leftMs={leftMs} />
    case 'reveal':
      return <Revelar snap={snap} me={me} />
    case 'bomb':
      return <Bombardear snap={snap} me={me} t={t} send={send} />
    case 'resolve':
      return <Resultado snap={snap} me={me} t={t} leftMs={leftMs} />
    case 'end':
      return <FinalPhone snap={snap} me={me} t={t} />
  }
}

function Colocar({ snap, me, t, ships, myShip, send }: { snap: Snap; me: string; t: TeamId; ships: ShipView[]; myShip?: ShipView; send: (type: string, d: unknown) => void }) {
  const [dir, setDir] = useState<Dir>('h')
  const [bad, setBad] = useState(0)
  const others = ships.filter((s) => s.owner !== me)
  const taken = new Set(others.flatMap((s) => s.cells))
  const tap = (cell: number) => {
    const cells = shipCells(snap.sz, cell, dir)
    if (!cells || cells.some((c) => taken.has(c))) { setBad((b) => b + 1); sfx.error(); vibrar(80); return }
    son.tap()
    vibrar(15)
    send('place', { cell, dir })
  }
  const rotate = () => {
    const d: Dir = dir === 'h' ? 'v' : 'h'
    setDir(d)
    sfx.click()
    if (myShip) {
      const anchor = Math.min(...myShip.cells)
      const cells = shipCells(snap.sz, anchor, d)
      if (cells && !cells.some((c) => taken.has(c))) send('place', { cell: anchor, dir: d })
    }
  }
  return (
    <div className="col bt-phone-col">
      <div className="card bt-phone-card tight">
        <h2>{myShip ? '¡Servidor escondido! 🖥️' : 'Toca dónde esconder tu servidor 🖥️'}</h2>
        <p className="muted">{myShip ? 'Puedes moverlo o girarlo hasta que acabe el tiempo.' : 'Ocupa 2 celdas. Tus compas ya ven el suyo.'}</p>
      </div>
      <Tablero key={bad} className={bad ? 'shake' : ''} size={snap.sz} team={t} shots={snap.st[t]} ships={ships} me={me} onCell={tap} label="initials" />
      <button className="btn white bt-rotate" onClick={rotate}>↻ Girar <span className="bt-rotate-now">ahora {dir === 'h' ? '↔' : '↕'}</span></button>
    </div>
  )
}

function Pregunta({ snap, send, answered, leftMs }: { snap: Snap; me: string; send: (type: string, d: unknown) => void; answered: boolean; leftMs: number | null }) {
  const [picked, setPicked] = useState<{ rd: number; i: number } | null>(null)
  const q = snap.q
  if (!q) return null
  const mine = picked && picked.rd === snap.rd ? picked.i : null
  const done = answered || mine !== null
  return (
    <div className="col bt-phone-col">
      <div className="card bt-phone-q pop" key={q.id}>{q.text}</div>
      <div className="bt-phone-opts">
        {q.opts.map((o, i) => (
          <button key={i} className={`bt-phone-opt ${done ? (mine === i ? 'picked' : 'dim') : ''}`} style={{ background: OPCIONES[i].color }} disabled={done}
            onClick={() => { setPicked({ rd: snap.rd, i }); send('answer', { round: snap.rd, choice: i }); son.tap(); vibrar(20) }}>
            <span className="bt-fig">{OPCIONES[i].figura}</span>
            <span>{o}</span>
          </button>
        ))}
      </div>
      <p className="center muted" style={{ margin: 0 }}>{done ? '¡Enviado! 🤞 Esperando a los demás…' : leftMs !== null && leftMs < 4000 ? '¡Apúrate! ⏰' : snap.xr ? '⚡ Ronda relámpago: el más rápido tira en cruz' : '🧠 Acierta = bombas 💣'}</p>
    </div>
  )
}

function Revelar({ snap, me }: { snap: Snap; me: string }) {
  const mine = snap.ps.find((p) => p.i === me)!
  const ok = snap.q?.ok ?? -1
  const right = mine.ch === ok
  const cross = snap.cross.includes(me)
  const fired = useRef(false)
  useEffect(() => {
    if (fired.current) return
    fired.current = true
    if (right) { sfx.ok(); vibrar([30, 40, 30]) } else sfx.error()
    if (cross) burst(true)
  }, [right, cross])
  return (
    <div className="col bt-phone-col">
      <div className={`banner ${right ? 'ok' : 'bad'} bt-phone-banner pop`}>
        {right ? '✅ ¡Correcto!' : mine.ch < 0 ? '⏰ Sin respuesta' : '❌ Nope'}
      </div>
      {right ? (
        <div className="card center bt-phone-card">
          <div className="bt-bombs-big">{Array.from({ length: mine.b }, (_, i) => <span key={i} className="pop" style={{ animationDelay: `${i * 0.08}s` }}>{cross && i === 0 ? '⚡' : '💣'}</span>)}</div>
          <h2>{mine.b === 1 ? '¡Tienes 1 bomba!' : `¡Tienes ${mine.b} bombas!`}</h2>
          {cross && <p className="pill sun">⚡ Fuiste el más rápido: tu 1ª bomba es en CRUZ</p>}
          <p style={{ margin: 0 }}>🎯 Ya vas a apuntar</p>
        </div>
      ) : (
        <div className="card center bt-phone-card">
          <p style={{ margin: 0 }}>Era: <b>{snap.q?.opts[ok]}</b></p>
          <p className="muted" style={{ margin: 0 }}>Esta ronda no tiras 👀</p>
        </div>
      )}
    </div>
  )
}

function Bombardear({ snap, me, t, send }: { snap: Snap; me: string; t: TeamId; send: (type: string, d: unknown) => void }) {
  const mine = snap.ps.find((p) => p.i === me)!
  const enemy = rival(t)
  const myAims = snap.am[me] ?? []
  const left = mine.b - myAims.length
  const isCross = snap.cross.includes(me)
  const marks: Mark[] = useMemo(() => withArms(snap.sz, snap.ps.filter((p) => p.t === t).flatMap((p) =>
    (snap.am[p.i] ?? []).map((cell, k) => ({ cell, kind: p.i === me ? 'mine' as const : 'mate' as const, label: p.i === me ? undefined : iniciales(p.n), cross: k === 0 && snap.cross.includes(p.i) })),
  )), [snap.am, snap.ps, snap.cross, snap.sz, t, me])
  const mateCells = new Set(marks.filter((m) => m.kind === 'mate' && !m.arm).map((m) => m.cell))
  const sunk = snapShips(snap, enemy).filter((s) => s.sunk)
  const tap = (cell: number) => {
    if (!mine.b) return
    son.mira()
    vibrar(15)
    send('aim', { round: snap.rd, cell })
  }
  return (
    <div className="col bt-phone-col">
      <div className={`card bt-phone-card tight ${mine.b ? '' : 'muted-card'}`}>
        {mine.b ? (
          <h2>{left > 0 ? `💣 Toca ${left} celda${left > 1 ? 's' : ''} del rival` : '🎯 ¡Listo! Puedes cambiar tus miras'}</h2>
        ) : (
          <h2>😅 Sin bombas: dile a tu equipo dónde tirar</h2>
        )}
        {isCross && <p className="pill sun" style={{ margin: '6px 0 0' }}>⚡ Tu primera mira es en CRUZ</p>}
        {mine.b > 0 && <p className="muted" style={{ margin: '4px 0 0' }}>💡 Remata junto a un 💥</p>}
      </div>
      <div className="bt-target-label">Datacenter {EQUIPOS[enemy].emoji} {EQUIPOS[enemy].nombre}</div>
      <Tablero size={snap.sz} team={enemy} shots={snap.st[enemy]} ships={sunk} marks={marks} label="initials"
        onCell={mine.b ? tap : undefined} canTap={(c) => snap.st[enemy][c] === '.' && !mateCells.has(c)} />
      <p className="center muted" style={{ margin: 0 }}>💥 tocado · 🔵 agua · 🎯 miras de tu equipo</p>
    </div>
  )
}

function Resultado({ snap, me, t, leftMs }: { snap: Snap; me: string; t: TeamId; leftMs: number | null }) {
  const shown = shownEvents(snap, leftMs)
  const shots = maskShots(snap, shown)
  const enemy = rival(t)
  const mine = snap.ev.slice(0, shown).filter((e) => e.by === me)
  const myShip = snapShips({ ...snap, st: shots }, t).find((s) => s.owner === me)
  const incoming = snap.ev.slice(0, shown).filter((e) => e.team === enemy && myShip && e.cells.some((c) => c.hit && myShip.cells.includes(c.cell)))
  const prev = useRef(0)
  useEffect(() => {
    if (shown <= prev.current) return
    const e = snap.ev[shown - 1]
    prev.current = shown
    if (e.by === me) {
      if (e.cells.some((c) => c.hit)) { son.boom(); vibrar([60, 30, 120]) } else son.splash()
    } else if (myShip && e.team === enemy && e.cells.some((c) => c.hit && myShip.cells.includes(c.cell))) {
      son.boom(); vibrar([200, 60, 200])
    }
  }, [shown, snap.ev, me, enemy, myShip])
  return (
    <div className="col bt-phone-col">
      <div className="card bt-phone-card tight">
        {mine.length ? (
          <div className="col" style={{ gap: 6 }}>
            {mine.map((e, i) => {
              const hit = e.cells.some((c) => c.hit)
              return (
                <div key={i} className={`bt-result pop ${e.sunk.length ? 'sunk' : hit ? 'hit' : 'miss'}`}>
                  <b>{coord(snap.sz, e.cells[0].cell)}{e.cross ? ' ⚡' : ''}</b>
                  <span>{e.sunk.length ? `💀 ¡Tumbaste a ${e.sunk.join(' y ')}!` : hit ? '💥 ¡TOCADO!' : '💧 Agua'}</span>
                </div>
              )
            })}
          </div>
        ) : (
          <h2>👀 ¡Mira la pantalla!</h2>
        )}
      </div>
      {incoming.length > 0 && <div className="banner bad bt-phone-banner shake">{myShip?.sunk ? '💀 ¡Tumbaron tu server! Sigue jugando' : '😱 ¡Le dieron a tu server!'}</div>}
      <div className="bt-target-label">Datacenter {EQUIPOS[enemy].emoji} {EQUIPOS[enemy].nombre}</div>
      <Tablero size={snap.sz} team={enemy} shots={shots[enemy]} ships={snapShips({ ...snap, st: shots }, enemy).filter((s) => s.sunk)} label="initials"
        fresh={new Set(snap.ev[shown - 1]?.team === t ? snap.ev[shown - 1].cells.map((c) => c.cell) : [])} />
    </div>
  )
}

function FinalPhone({ snap, me, t }: { snap: Snap; me: string; t: TeamId }) {
  const res = snap.res
  const mine = snap.ps.find((p) => p.i === me)!
  const won = res?.winner === t
  const draw = res?.winner === 'draw'
  const fired = useRef(false)
  useEffect(() => {
    if (fired.current) return
    fired.current = true
    if (won) { sfx.win(); burst(); vibrar([80, 50, 80, 50, 200]) } else if (!draw) sfx.lose()
  }, [won, draw])
  if (!res) return null
  return (
    <div className="col bt-phone-col">
      <div className={`card center bt-phone-card pop ${won ? 'win' : ''}`}>
        <Mascot mood={won ? 'party' : draw ? 'think' : 'sad'} size={120} className="bounce" />
        <h2 className="bt-phone-end">{won ? '🏆 ¡GANARON!' : draw ? '🤝 ¡Empate!' : '😢 Perdieron…'}</h2>
        {!won && !draw && res.winner !== 'draw' && <p className="bt-phone-winner">Ganó {EQUIPOS[res.winner].emoji} {EQUIPOS[res.winner].nombre}</p>}
        <p style={{ margin: 0 }}>{FINAL[res.reason]}</p>
        <div className="row bt-phone-stats">
          <span className="pill sun">💥 {mine.h} {mine.h === 1 ? 'impacto' : 'impactos'}</span>
          <span className="pill lime">🧠 {mine.k} {mine.k === 1 ? 'acierto' : 'aciertos'}</span>
          {mine.s > 0 && <span className="pill coral">💀 {mine.s} {mine.s === 1 ? 'tumbado' : 'tumbados'}</span>}
        </div>
        {res.mvp === me && <p className="pill sun bt-mvp-phone">⭐ ¡Eres el MVP!</p>}
        <p className="muted" style={{ margin: 0 }}>{won ? 'Miren la laptop: ¡toca girar la ruleta! 🎡' : 'Pide la revancha 😤'}</p>
      </div>
    </div>
  )
}
