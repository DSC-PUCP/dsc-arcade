// Bots que juegan partidas completas con el motor real (balance y pruebas). Sin React.
import { aim, answer, createGame, join, mulberry32, rival, seen, start, teamOf, tick, type BatallaCfg, type Game, type Pregunta, type Result, type TeamId } from './engine.ts'

// Igual que games.batalla en src/config/arcade.json: si cambias uno, cambia el otro.
export const CFG_SIM: BatallaCfg = {
  minPerTeam: 1, maxPerTeam: 4, placeSeconds: 20, questionSeconds: 12, revealSeconds: 3, bombSeconds: 10,
  maxRounds: 7, gameSeconds: 240, bombsPerRound: 6, fleet: 4, boardSize: 6, shipLength: 2, crossBomb: true, crossCost: 1,
}

export interface SimOpts {
  a: number
  b: number
  /** Tasa de acierto por equipo (0–1). */
  accA: number
  accB: number
  /** Probabilidad de apuntar "con cabeza" (rematar alrededor de un tocado) en vez de al azar. */
  smart: number
  seed: number
  cfg?: BatallaCfg
}

export interface SimResult {
  result: Result
  rounds: number
  ms: number
  /** Terminó porque cayó una flota entera. */
  sunkOut: boolean
}

const BANK: Pregunta[] = Array.from({ length: 80 }, (_, i) => ({ id: `q${i}`, q: `¿${i}?`, opts: ['a', 'b', 'c', 'd'], tema: 'sim' }))

function huntCells(g: Game, t: TeamId): number[] {
  const b = g.boards[rival(t)], size = g.cfg.boardSize
  const sunkCells = new Set(b.ships.filter((s) => s.cells.every((c) => b.shots[c] === 2)).flatMap((s) => s.cells))
  const open = b.shots.map((s, c) => (s === 2 && !sunkCells.has(c) ? c : -1)).filter((c) => c >= 0)
  const out = new Set<number>()
  for (const c of open) {
    const r = Math.floor(c / size), k = c % size
    for (const [y, x] of [[r - 1, k], [r + 1, k], [r, k - 1], [r, k + 1]]) {
      if (y >= 0 && x >= 0 && y < size && x < size && !b.shots[y * size + x]) out.add(y * size + x)
    }
  }
  return [...out]
}

export function simulate(o: SimOpts): SimResult {
  const cfg = o.cfg ?? CFG_SIM
  const rng = mulberry32(o.seed * 7919 + 13)
  const g = createGame(cfg, BANK, o.seed)
  let now = 1000
  const ids: string[] = []
  for (let i = 0; i < o.a + o.b; i++) {
    const id = `p${i}`
    join(g, id, `J${i}`, now)
    ids.push(id)
  }
  // Fuerza los tamaños pedidos (join reparte parejo).
  ids.forEach((id, i) => { g.players[id].team = i < o.a ? 'A' : 'B' })
  start(g, now)
  const plan: Record<string, { at: number; ok: boolean; aimAt: number }> = {}
  let planned = -1
  for (let step = 0; step < 5000 && g.phase !== 'end'; step++) {
    now += 100
    for (const id of ids) seen(g, id, now)
    if (g.phase === 'question' && planned !== g.round) {
      planned = g.round
      for (const id of ids) {
        const acc = g.players[id].team === 'A' ? o.accA : o.accB
        plan[id] = { at: now + 1500 + rng() * 7000, ok: rng() < acc, aimAt: 1 + rng() * 6000 }
      }
    }
    if (g.phase === 'question') {
      for (const id of ids) {
        const p = plan[id]
        if (now >= p.at && !g.answers[id]) answer(g, id, g.round, p.ok ? g.q!.ok : (g.q!.ok + 1) % 4, now)
      }
    }
    if (g.phase === 'bomb') {
      for (const id of ids) {
        const n = g.bombs[id] ?? 0
        if (!n || now - g.phaseStart < plan[id].aimAt || (g.aims[id]?.length ?? 0) >= n) continue
        const t = g.players[id].team
        const taken = new Set(teamOf(g, t).flatMap((p) => g.aims[p.id] ?? []))
        const free = g.boards[rival(t)].shots.map((s, c) => (s || taken.has(c) ? -1 : c)).filter((c) => c >= 0)
        const hunt = huntCells(g, t).filter((c) => !taken.has(c))
        const pool = hunt.length && rng() < o.smart ? hunt : free
        if (pool.length) aim(g, id, g.round, pool[Math.floor(rng() * pool.length)], now)
      }
    }
    tick(g, now)
  }
  const total = cfg.fleet * cfg.shipLength
  return { result: g.result!, rounds: g.round, ms: now - g.gameStart, sunkOut: Math.max(g.result!.score.A, g.result!.score.B) >= total }
}

export interface Resumen {
  n: number
  /** Rondas jugadas: media y percentiles. */
  media: number
  p10: number
  p50: number
  p90: number
  /** % que termina por flota hundida. */
  hundidas: number
  /** % que termina en ≤ 2 rondas. */
  cortas: number
  /** % de victorias de A. */
  ganaA: number
  empates: number
  /** Duración media (s) desde la colocación. */
  segundos: number
}

export function resumir(opts: Omit<SimOpts, 'seed'>, n = 400): Resumen {
  const rs = Array.from({ length: n }, (_, i) => simulate({ ...opts, seed: i + 1 }))
  const rounds = rs.map((r) => r.rounds).sort((a, b) => a - b)
  const pct = (f: (r: SimResult) => boolean) => Math.round((rs.filter(f).length / n) * 1000) / 10
  return {
    n,
    media: Math.round((rounds.reduce((a, b) => a + b, 0) / n) * 10) / 10,
    p10: rounds[Math.floor(n * 0.1)], p50: rounds[Math.floor(n * 0.5)], p90: rounds[Math.floor(n * 0.9)],
    hundidas: pct((r) => r.sunkOut),
    cortas: pct((r) => r.rounds <= 2),
    ganaA: pct((r) => r.result.winner === 'A'),
    empates: pct((r) => r.result.winner === 'draw'),
    segundos: Math.round(rs.reduce((a, r) => a + r.ms, 0) / n / 1000),
  }
}
