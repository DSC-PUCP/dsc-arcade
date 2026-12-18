import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { config } from '../../lib/config'
import type { PrizeCtx } from '../../lib/prize'
import { joinUrl, newRoomCode, openRoom, type RoomStatus } from '../../lib/realtime'
import { sfx } from '../../lib/sfx'
import { useStored } from '../../lib/storage'
import { burst, party } from '../../lib/fx'
import { emitBugle } from '../../lib/bugle/bus'
import { Mascot } from '../../components/Mascot'
import { TimerBar } from '../../components/TimerBar'
import {
  advance, aim, answer, canStart, createGame, finish, join, kickPlayer, movePlayer, place, rival, seen,
  snapshot, snapShips, start, tick, toLobby, TEAMS,
  type BatallaCfg, type BombEvent, type Dir, type Game, type Snap, type SnapPlayer, type TeamId,
} from './engine'
import { PREGUNTAS } from '../../data/batalla/preguntas'
import { EQUIPOS, FINAL, FRASES, OPCIONES } from '../../data/batalla/textos'
import { Tablero } from './Tablero'
import { coord, iniciales, maskShots, mmss, shownEvents, withArms, type Mark } from './vista'
import { son } from './sonidos'
import { musicaBatalla } from './musica'
import './batalla.css'

const { enabled: _enabled, ...rest } = config.games.batalla
const CFG: BatallaCfg = rest

const PHASE_SECONDS: Partial<Record<Snap['ph'], number>> = {
  place: CFG.placeSeconds, question: CFG.questionSeconds, reveal: CFG.revealSeconds, bomb: CFG.bombSeconds,
}

export function Batalla({ onPrize }: { onPrize: (c: PrizeCtx) => void }) {
  const [code] = useState(() => newRoomCode())
  const [g] = useState(() => createGame(CFG, PREGUNTAS))
  const [snap, setSnap] = useState<Snap>(() => snapshot(g, Date.now()))
  const [status, setStatus] = useState<RoomStatus>('connecting')
  const flushRef = useRef<(force?: boolean) => void>(() => {})

  useEffect(() => {
    const room = openRoom('batalla', code)
    // Último estado difundido y última fase vista (para avisar a Bugle al cambiar de fase).
    const sent = { seq: -1, at: 0, ph: g.phase }
    const flush = (force = false) => {
      const now = Date.now()
      tick(g, now)
      if (g.phase !== sent.ph) { sent.ph = g.phase; contarABugle(g) }
      const s = snapshot(g, now)
      setSnap(s)
      if (force || (g.seq !== sent.seq && now - sent.at >= 90) || now - sent.at > 2000) {
        room.send('state', s)
        sent.seq = g.seq
        sent.at = now
      }
    }
    flushRef.current = flush
    const reply = (from: string, r: string) => { if (r === 'full' || r === 'name' || r === 'kicked') room.send('reject', { to: from, reason: r }) }
    const offs = [
      // `hello` = latido del celular; si trae nombre y no lo conocemos, entra solo (recarga o reconexión).
      room.on<{ name?: string }>('hello', (d, from) => {
        const now = Date.now()
        if (!seen(g, from, now) && d?.name) reply(from, join(g, from, String(d.name), now, false))
        flush()
      }),
      room.on<{ name?: string }>('join', (d, from) => { reply(from, join(g, from, String(d?.name ?? ''), Date.now())); flush() }),
      room.on<{ cell: number; dir: Dir }>('place', (d, from) => { seen(g, from, Date.now()); place(g, from, Number(d?.cell), d?.dir); flush() }),
      room.on<{ round: number; choice: number }>('answer', (d, from) => { answer(g, from, Number(d?.round), Number(d?.choice), Date.now()); flush() }),
      room.on<{ round: number; cell: number }>('aim', (d, from) => { aim(g, from, Number(d?.round), Number(d?.cell), Date.now()); flush() }),
    ]
    const offStatus = room.onStatus(setStatus)
    const id = setInterval(flush, 100)
    return () => {
      clearInterval(id)
      offs.forEach((o) => o())
      offStatus()
      room.close()
    }
  }, [code, g])

  const act = useCallback((f: (now: number) => unknown) => { f(Date.now()); flushRef.current(true) }, [])
  const doStart = useCallback(() => act((now) => start(g, now)), [act, g])
  const doSkip = useCallback(() => act((now) => advance(g, now)), [act, g])
  const doFinish = useCallback(() => act((now) => finish(g, now)), [act, g])
  const doRematch = useCallback(() => act((now) => toLobby(g, now)), [act, g])

  // Teclado: Enter = acción principal de la fase.
  const ph = snap.ph
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat) return
      const el = e.target as HTMLElement
      if (el.closest('button, input, textarea, select, a')) return
      e.preventDefault()
      if (ph === 'lobby') { if (canStart(g, Date.now())) { sfx.click(); doStart() } }
      else if (ph === 'end') doRematch()
      else doSkip()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ph, g, doStart, doSkip, doRematch])

  // Música épica de fondo (tenue) durante la partida; más percusión mientras caen las bombas.
  const [conMusica, setConMusica] = useStored<boolean>('batalla-musica', true)
  const enPartida = ph !== 'lobby' && ph !== 'end'
  useEffect(() => {
    if (!conMusica || !enPartida) return
    musicaBatalla.start()
    return () => musicaBatalla.stop()
  }, [conMusica, enPartida])
  useEffect(() => {
    musicaBatalla.setIntensa(ph === 'bomb' || ph === 'resolve')
  }, [ph])

  // Sonidos por cambio de fase.
  const rd = snap.rd
  useEffect(() => {
    if (ph === 'place') sfx.whoosh()
    if (ph === 'question') sfx.notif()
    if (ph === 'bomb') son.silbido()
  }, [ph, rd])

  const canGo = ph === 'lobby' && TEAMS.every((t) => snap.ps.filter((p) => p.t === t && p.on).length >= CFG.minPerTeam)
  return (
    <div className="bt-host">
      {ph === 'lobby' ? (
        <Lobby snap={snap} code={code} status={status} canGo={canGo} onStart={doStart}
          onMove={(id) => act(() => movePlayer(g, id))} onRemove={(id) => act(() => kickPlayer(g, id))} />
      ) : ph === 'end' ? (
        <Final snap={snap} onPrize={onPrize} onRematch={doRematch} />
      ) : (
        <Partida snap={snap} onSkip={doSkip} onFinish={doFinish} conMusica={conMusica} onMusica={setConMusica} />
      )}
    </div>
  )
}

/** Bugle: resumen al empezar la resolución de cada ronda y al terminar la partida. */
function contarABugle(g: Game) {
  if (g.phase === 'resolve') {
    const evs = g.events
    const caidos = evs.flatMap((e) => e.sunk.map((s) => `${EQUIPOS[e.team].nombre} tumbó el server de ${s}`))
    const hits = evs.filter((e) => e.cells.some((c) => c.hit)).length
    emitBugle({ type: 'batalla_ronda', detalle: `ronda ${g.round}: ${hits} bombas acertadas de ${evs.length}${caidos.length ? '. ' + caidos.join('; ') : ''}` })
  } else if (g.phase === 'end' && g.result) {
    const res = g.result
    const mvp = res.mvp ? g.players[res.mvp] : null
    emitBugle({
      type: 'batalla_final',
      ganador: res.winner === 'draw' ? 'empate' : EQUIPOS[res.winner].nombre,
      marcador: `${res.score.A}–${res.score.B}`,
      detalle: `${FINAL[res.reason]}${mvp ? `. MVP: ${mvp.name} con ${mvp.hits} impactos` : ''}`,
    })
  }
}

// ---------- Lobby ----------

function Lobby(props: {
  snap: Snap; code: string; status: RoomStatus; canGo: boolean
  onStart: () => void; onMove: (id: string) => void; onRemove: (id: string) => void
}) {
  const { snap, code } = props
  const url = joinUrl('batalla', code)
  return (
    <div className="bt-lobby">
      <div className="card bt-join pop">
        <h2 className="bt-title">💣 Batalla de Equipos</h2>
        <p className="bt-vs"><span className="bt-chip A">☀️ Modo Claro</span> vs <span className="bt-chip B">🌙 Modo Oscuro</span></p>
        <div className="bt-qr"><QRCodeSVG value={url} fgColor="#2b2670" level="M" marginSize={1} /></div>
        <div className="bt-code">
          <span>Escanea y entra · código</span>
          <b>{code}</b>
        </div>
        <span className={`bt-status ${props.status}`}>{props.status === 'online' ? '● Sala abierta' : props.status === 'connecting' ? '● Conectando…' : '● Sin conexión'}</span>
      </div>
      <div className="col bt-lobby-side">
        <div className="bt-teams">
          {TEAMS.map((t) => {
            const ps = snap.ps.filter((p) => p.t === t)
            return (
              <div key={t} className={`card bt-team-col ${t}`}>
                <h3>{EQUIPOS[t].emoji} {EQUIPOS[t].nombre}</h3>
                {ps.map((p) => (
                  <div key={p.i} className={`bt-player pop ${p.on ? '' : 'off'}`}>
                    <span className="bt-avatar">{iniciales(p.n)}</span>
                    <span className="grow">{p.n}{!p.on && ' 📵'}</span>
                    <button className="btn sm white" title="Cambiar de equipo" onClick={() => props.onMove(p.i)}>⇄</button>
                    <button className="btn sm white" title="Quitar" onClick={() => props.onRemove(p.i)}>✕</button>
                  </div>
                ))}
                {Array.from({ length: Math.max(0, CFG.maxPerTeam - ps.length) }, (_, i) => (
                  <div key={i} className="bt-player empty">esperando…</div>
                ))}
              </div>
            )
          })}
        </div>
        <div className="card bt-rules">
          <div>📱 <b>Escanea el QR</b> y esconde tu <b>servidor 🖥️</b>.</div>
          <div>🧠 <b>Acierta</b> la pregunta = <b>bombas 💣</b> para tu equipo.</div>
          <div>🎯 <b>Bombardea</b> el datacenter rival. ¡Tumba todos sus servers!</div>
          <div>⚡ Cada {CFG.crossEvery} rondas: el más rápido tira en <b>cruz</b>.</div>
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn big sun" disabled={!props.canGo} onClick={props.onStart}>▶ Empezar</button>
          <span className="muted">{props.canGo ? 'o presiona Enter' : `Mínimo ${CFG.minPerTeam} vs ${CFG.minPerTeam} · máximo ${CFG.maxPerTeam} vs ${CFG.maxPerTeam}`}</span>
        </div>
      </div>
    </div>
  )
}

// ---------- Partida ----------

/** Frase fija por explosión (se deriva del índice, así no cambia en cada render). */
const fraseDe = (e: BombEvent, rd: number, i: number) => {
  const lista = e.sunk.length ? FRASES.hundido : e.cells.some((c) => c.hit) ? FRASES.tocado : FRASES.agua
  return lista[(rd * 7 + i * 3) % lista.length]
}

/** Golpes recibidos por el datacenter de `t` en las explosiones ya mostradas (cambia → sacudida). */
const golpes = (snap: Snap, shown: number, t: TeamId) =>
  snap.ev.slice(0, shown).filter((e) => rival(e.team) === t && e.cells.some((c) => c.hit)).length

function useResolveAnim(snap: Snap) {
  const shown = shownEvents(snap, snap.left)
  const last: BombEvent | null = snap.ph === 'resolve' && shown > 0 ? snap.ev[shown - 1] : null
  const prev = useRef(0)
  // Sonido y confetti cuando cae cada explosión.
  useEffect(() => {
    if (snap.ph !== 'resolve') { prev.current = 0; return }
    if (shown <= prev.current) return
    const e = snap.ev[shown - 1]
    prev.current = shown
    if (e.sunk.length) { son.hundido(); burst(true) }
    else if (e.cells.some((c) => c.hit)) son.boom()
    else son.splash()
  }, [shown, snap.ph, snap.ev])
  const resolving = snap.ph === 'resolve'
  const shots = resolving ? maskShots(snap, shown) : snap.st
  const fresh = new Set(last ? last.cells.map((c) => c.cell) : [])
  const shake: Record<TeamId, number> = { A: resolving ? golpes(snap, shown, 'A') : 0, B: resolving ? golpes(snap, shown, 'B') : 0 }
  const frase = last ? fraseDe(last, snap.rd, shown) : ''
  // Tras la última explosión, los ~2 s finales muestran el resumen de la ronda.
  const cierre = resolving && snap.left !== null && snap.left <= 2000
  return { shown, last, shots, fresh, shake, frase, cierre }
}

/** Pitido en los últimos 3 s de la colocación, la pregunta y el bombardeo (solo si el conteo llegó normal hasta 4). */
function useCuentaRegresiva(ph: Snap['ph'], rd: number, secs: number | null) {
  const st = useRef({ key: '', armed: false })
  useEffect(() => {
    const key = `${ph}:${rd}`
    if (st.current.key !== key) st.current = { key, armed: false }
    if (ph !== 'place' && ph !== 'question' && ph !== 'bomb') return
    if (secs === 4) st.current.armed = true
    else if (st.current.armed && secs !== null && secs >= 1 && secs <= 3) son.tic(secs === 1)
  }, [ph, rd, secs])
}

function Partida({ snap, onSkip, onFinish, conMusica, onMusica }: { snap: Snap; onSkip: () => void; onFinish: () => void; conMusica: boolean; onMusica: (m: boolean) => void }) {
  const anim = useResolveAnim(snap)
  const byId = useMemo(() => Object.fromEntries(snap.ps.map((p) => [p.i, p])), [snap.ps])
  const score = { A: anim.shots.B.split('x').length - 1, B: anim.shots.A.split('x').length - 1 }
  useCuentaRegresiva(snap.ph, snap.rd, snap.left !== null ? Math.ceil(snap.left / 1000) : null)

  const left = snap.left !== null ? snap.left / 1000 : 0
  const total = PHASE_SECONDS[snap.ph]
  const off = snap.ps.filter((p) => !p.on)

  return (
    <div className="bt-game">
      <div className="bt-top">
        <span className="pill sun bt-round">Ronda {Math.max(1, snap.rd)}/{snap.mr}</span>
        <span className={`pill bt-clock ${snap.gl !== null && snap.gl < 30000 ? 'coral' : ''}`}>⏱ {mmss(snap.gl ?? 0)}</span>
        <div className="bt-score">
          <span className="bt-chip A">☀️ {score.A}</span>
          <span className="bt-score-sep">💥 celdas tumbadas</span>
          <span className="bt-chip B">{score.B} 🌙</span>
        </div>
        {off.length > 0 && (
          <span className="pill coral bt-off" title={off.map((p) => p.n).join(', ')}>📵 {off.length === 1 ? `${off[0].n} sin señal` : `${off.length} sin señal`}</span>
        )}
        <span className="spacer" />
        <button className="icon-btn" title={conMusica ? 'Apagar música' : 'Prender música'} aria-label={conMusica ? 'Apagar música' : 'Prender música'} aria-pressed={conMusica}
          onClick={(e) => { e.currentTarget.blur(); onMusica(!conMusica) }}>{conMusica ? '🎵' : '🔕'}</button>
        <button className="btn sm white" onClick={onSkip} title="Enter">⏭ Saltar</button>
        <button className="btn sm coral" onClick={onFinish}>🏁 Terminar</button>
      </div>
      <div className="bt-arena">
        <EquipoPanel t="A" snap={snap} shots={anim.shots.A} fresh={anim.last && anim.last.team === 'B' ? anim.fresh : undefined} shake={anim.shake.A} byId={byId} />
        <div className="bt-center">
          <Pasos ph={snap.ph} />
          {total && snap.ph !== 'reveal' && <TimerBar left={left} total={total} />}
          <Centro snap={snap} anim={anim} byId={byId} />
        </div>
        <EquipoPanel t="B" snap={snap} shots={anim.shots.B} fresh={anim.last && anim.last.team === 'A' ? anim.fresh : undefined} shake={anim.shake.B} byId={byId} />
      </div>
    </div>
  )
}

function EquipoPanel(props: { t: TeamId; snap: Snap; shots: string; fresh?: Set<number>; shake: number; byId: Record<string, SnapPlayer> }) {
  const { t, snap } = props
  const eq = EQUIPOS[t]
  const ships = snapShips({ ...snap, st: { ...snap.st, [t]: props.shots } }, t)
  const enemy = rival(t)
  // En el bombardeo se ven las miras del equipo rival sobre este datacenter.
  const marks: Mark[] = snap.ph === 'bomb'
    ? snap.ps.filter((p) => p.t === enemy).flatMap((p) => (snap.am[p.i] ?? []).map((cell, k) => ({ cell, kind: 'mate' as const, label: iniciales(p.n), cross: k === 0 && snap.cross.includes(p.i) })))
    : []
  const ps = snap.ps.filter((p) => p.t === t)
  const alive = ships.filter((s) => !s.sunk).length
  return (
    <div className={`card bt-panel ${t}`}>
      <div className="bt-panel-head">
        <h3>{eq.emoji} {eq.nombre}</h3>
        {snap.ph !== 'place' && <span className="bt-servers" title="Servidores en pie">🖥️ {alive}/{ships.length}</span>}
      </div>
      <Tablero className={props.shake ? `bt-jolt${props.shake % 2}` : ''} size={snap.sz} team={t} shots={props.shots}
        ships={ships.filter((s) => s.sunk)} marks={withArms(snap.sz, marks)} fresh={props.fresh} label="name" />
      <div className="bt-roster">
        {ps.map((p) => <Jugador key={p.i} p={p} snap={snap} />)}
      </div>
    </div>
  )
}

function Jugador({ p, snap }: { p: SnapPlayer; snap: Snap }) {
  const ok = snap.q?.ok ?? null
  let status = ''
  if (snap.ph === 'place') status = snap.sh[p.t].some((s) => s[0] === p.i) ? '✅' : '⏳'
  else if (snap.ph === 'question') status = p.a ? '✔️' : '💭'
  else if ((snap.ph === 'reveal' || snap.ph === 'bomb') && ok !== null) {
    status = p.ch === ok ? `${snap.cross.includes(p.i) ? '⚡' : ''}💣×${p.b}` : p.ch < 0 ? '😴' : '❌'
  } else status = p.h ? `💥${p.h}` : ''
  const right = (snap.ph === 'reveal' || snap.ph === 'bomb') && ok !== null && p.ch === ok
  const wrong = (snap.ph === 'reveal' || snap.ph === 'bomb') && ok !== null && p.ch !== ok
  return (
    <div className={`bt-mini ${p.on ? '' : 'off'} ${right ? 'right' : ''} ${wrong ? 'wrong' : ''} ${snap.ph === 'question' && p.a ? 'done' : ''}`}>
      <span className="bt-avatar sm">{iniciales(p.n)}</span>
      <span className="bt-mini-name">{!p.on && '📵 '}{p.n}</span>
      <span className="bt-mini-st">{status}</span>
    </div>
  )
}

function Centro({ snap, anim, byId }: { snap: Snap; anim: ReturnType<typeof useResolveAnim>; byId: Record<string, SnapPlayer> }) {
  if (snap.ph === 'place') {
    const placed = TEAMS.reduce((n, t) => n + snap.sh[t].filter((s) => s[0]).length, 0)
    return (
      <div className="center bt-msg pop">
        <div className="bt-big-emoji wiggle">🖥️</div>
        <h2>¡Escondan su servidor!</h2>
        <p className="bt-hacer">📱 Tócalo en tu celular</p>
        <span className="pill lime">{placed}/{snap.ps.length} listos</span>
      </div>
    )
  }
  if (!snap.q) return null
  if (snap.ph === 'question' || snap.ph === 'reveal') {
    const reveal = snap.ph === 'reveal'
    const answered = snap.ps.filter((p) => p.a).length
    return (
      <div className="bt-question" key={snap.q.id}>
        {snap.xr === 1 && <span className="banner bt-relampago wiggle">⚡ RONDA RELÁMPAGO: el más rápido tira en cruz</span>}
        <span className="pill lilac">{snap.q.tema}</span>
        <h2 className="pop">{snap.q.text}</h2>
        <div className="bt-opts">
          {snap.q.opts.map((o, i) => (
            <div key={i} className={`bt-opt ${reveal ? (i === snap.q!.ok ? 'ok pop' : 'dim') : ''}`} style={{ background: OPCIONES[i].color }}>
              <span className="bt-fig">{OPCIONES[i].figura}</span>{o}
            </div>
          ))}
        </div>
        {reveal ? <RevealInfo snap={snap} /> : (
          <p className="bt-hacer">📱 Responde en tu celular <span className="pill">✔️ {answered}/{snap.ps.length}</span></p>
        )}
      </div>
    )
  }
  if (snap.ph === 'bomb') {
    const aimed = (t: TeamId) => snap.ps.filter((p) => p.t === t).reduce((n, p) => n + (snap.am[p.i]?.length ?? 0), 0)
    const bombs = (t: TeamId) => snap.ps.filter((p) => p.t === t).reduce((n, p) => n + p.b, 0)
    return (
      <div className="center bt-msg">
        <div className="bt-big-emoji bounce">💣</div>
        <h2 className="pop">¡A BOMBARDEAR!</h2>
        <p className="bt-hacer">📱 Toca celdas del datacenter rival</p>
        <p className="muted bt-tip">💡 Remata junto a un 💥</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          {TEAMS.map((t) => (
            <span key={t} className={`bt-chip ${t}`}>{EQUIPOS[t].emoji} 🎯 {aimed(t)}/{bombs(t)}</span>
          ))}
        </div>
      </div>
    )
  }
  if (snap.ph === 'resolve') {
    const e = anim.last
    if (!e) return <div className="center bt-msg"><div className="bt-big-emoji bounce">📡</div><h2>¡Ahí van las bombas!</h2></div>
    if (anim.shown === snap.ev.length && anim.cierre) return <FinRonda snap={snap} />
    const hit = e.cells.some((c) => c.hit)
    const who = byId[e.by]?.n ?? '??'
    const cells = e.cells.map((c) => coord(snap.sz, c.cell))
    return (
      <div className="center bt-msg" key={anim.shown}>
        <div className={`banner ${e.sunk.length ? 'bad' : hit ? 'ok' : ''} bt-boom-banner pop ${e.sunk.length ? 'sunk' : hit ? 'hit' : 'miss'}`}>
          {e.sunk.length ? `💀 ¡CAYÓ EL SERVER DE ${e.sunk.join(' Y ').toUpperCase()}!` : hit ? '💥 ¡TOCADO!' : '💧 Agua'}
        </div>
        <p className="bt-shooter">
          <span className={`bt-chip ${e.team}`}>{EQUIPOS[e.team].emoji} {who}</span> {e.cross ? '⚡ cruz en' : '→'} <b>{e.cross ? coord(snap.sz, e.cells[0].cell) : cells.join(', ')}</b>
        </p>
        <p className="bt-frase">{anim.frase}</p>
        <span className="muted bt-count">{anim.shown}/{snap.ev.length} bombas</span>
      </div>
    )
  }
  return null
}

function RevealInfo({ snap }: { snap: Snap }) {
  const ok = snap.q!.ok
  const fast = snap.cross.map((id) => snap.ps.find((p) => p.i === id)).filter(Boolean) as SnapPlayer[]
  const right = snap.ps.filter((p) => p.ch === ok).length
  if (!right) return <span className="banner bad bt-reveal-banner pop">{FRASES.nadie}</span>
  return (
    <div className="col" style={{ alignItems: 'center', gap: 8 }}>
      <div className="row bt-reveal-teams">
        {TEAMS.map((t) => {
          const ps = snap.ps.filter((p) => p.t === t)
          const bien = ps.filter((p) => p.ch === ok).length
          const bombas = ps.reduce((n, p) => n + p.b, 0)
          return <span key={t} className={`bt-chip ${t} pop`}>{EQUIPOS[t].emoji} ✅ {bien}/{ps.length} → 💣 {bombas}</span>
        })}
      </div>
      {fast.map((p) => <span key={p.i} className={`bt-chip ${p.t} pop`}>⚡ {p.n}: ¡bomba en cruz!</span>)}
      <p className="bt-hacer">🎯 Ahora: ¡a apuntar!</p>
    </div>
  )
}

/** Resumen corto al terminar de caer las bombas de la ronda. */
function FinRonda({ snap }: { snap: Snap }) {
  const celdas = (t: TeamId) => snap.ev.filter((e) => e.team === t).reduce((n, e) => n + e.cells.filter((c) => c.hit).length, 0)
  const ultima = snap.rd >= snap.mr
  return (
    <div className="center bt-msg pop">
      <h2>Fin de la ronda {snap.rd}</h2>
      <div className="row" style={{ justifyContent: 'center' }}>
        {TEAMS.map((t) => <span key={t} className={`bt-chip ${t}`}>{EQUIPOS[t].emoji} +{celdas(t)} 💥</span>)}
      </div>
      {!ultima && <p className="bt-hacer">{snap.xn ? '⚡ Se viene ronda relámpago' : '🧠 Prepárense: otra pregunta'}</p>}
    </div>
  )
}

const PASOS: { ph: Snap['ph']; emoji: string; txt: string }[] = [
  { ph: 'question', emoji: '🧠', txt: 'Pregunta' },
  { ph: 'reveal', emoji: '💣', txt: 'Bombas' },
  { ph: 'bomb', emoji: '🎯', txt: 'Apunten' },
  { ph: 'resolve', emoji: '💥', txt: 'Explosiones' },
]

/** En qué parte de la ronda estamos: el paso actual con texto, los demás solo con su emoji. */
function Pasos({ ph }: { ph: Snap['ph'] }) {
  if (ph === 'place') return <div className="bt-pasos"><span className="on">🖥️ Escondan su servidor</span></div>
  return (
    <div className="bt-pasos">
      {PASOS.map((p, i) => (
        <span key={p.ph} className={p.ph === ph ? 'on' : ''} title={p.txt}>{i + 1}. {p.emoji}{p.ph === ph && ` ${p.txt}`}</span>
      ))}
    </div>
  )
}

// ---------- Final ----------

function Final({ snap, onPrize, onRematch }: { snap: Snap; onPrize: (c: PrizeCtx) => void; onRematch: () => void }) {
  const res = snap.res!
  const w = res.winner
  const mvp = snap.ps.find((p) => p.i === res.mvp)
  const marcador = `${res.score.A}–${res.score.B}`
  useEffect(() => {
    if (w === 'draw') sfx.lose()
    else { sfx.win(); party() }
  }, [w])
  const label = w === 'draw' ? `${EQUIPOS.A.nombre} y ${EQUIPOS.B.nombre}` : EQUIPOS[w].nombre
  const players = w === 'draw' ? snap.ps : snap.ps.filter((p) => p.t === w)
  return (
    <div className="bt-final">
      <div className={`card bt-final-card pop ${w}`}>
        <Mascot mood={w === 'draw' ? 'think' : 'party'} size={120} className="bounce" />
        <h2>{w === 'draw' ? '🤝 ¡EMPATE TÉCNICO!' : `🏆 ¡GANÓ ${EQUIPOS[w].emoji} ${EQUIPOS[w].nombre.toUpperCase()}!`}</h2>
        <p className="bt-final-why">{FINAL[res.reason]}</p>
        <div className="bt-score big">
          <span className="bt-chip A">☀️ {res.score.A}</span>
          <span className="bt-score-sep">celdas tumbadas</span>
          <span className="bt-chip B">{res.score.B} 🌙</span>
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          {players.map((p) => <span key={p.i} className="pill">{p.n}</span>)}
        </div>
        {mvp && (
          <div className="bt-mvp pop">⭐ MVP: <b>{mvp.n}</b> · {mvp.h} impacto{mvp.h === 1 ? '' : 's'}{mvp.s ? ` · ${mvp.s} server${mvp.s > 1 ? 's' : ''} tumbado${mvp.s > 1 ? 's' : ''}` : ''}</div>
        )}
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn big sun" autoFocus onClick={() => onPrize({ game: 'batalla', gameLabel: 'Batalla de Equipos', player: label, score: `${marcador} celdas` })}>🎡 Girar la ruleta</button>
          <button className="btn white" onClick={onRematch}>🔁 Revancha</button>
        </div>
      </div>
      <div className="bt-final-boards">
        {TEAMS.map((t) => (
          <div key={t} className={`card bt-panel ${t} small`}>
            <div className="bt-panel-head"><h3>{EQUIPOS[t].emoji} {EQUIPOS[t].nombre}</h3></div>
            <Tablero size={snap.sz} team={t} shots={snap.st[t]} ships={snapShips(snap, t)} label="name" />
          </div>
        ))}
      </div>
    </div>
  )
}
