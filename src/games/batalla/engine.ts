// Motor de "Batalla de Equipos": lógica pura, sin React ni DOM.
// El host (laptop) es la única autoridad: guarda un `Game` mutable, le aplica las intenciones que llegan de
// los celulares (join, place, answer, aim) y llama a `tick(g, now)` con su reloj. Todo recibe `now` (ms) y
// la suerte sale de un RNG con semilla, así que una partida se puede repetir exacta en pruebas y simulaciones.

export type TeamId = 'A' | 'B'
export const TEAMS: readonly TeamId[] = ['A', 'B']
export const rival = (t: TeamId): TeamId => (t === 'A' ? 'B' : 'A')

export type Phase = 'lobby' | 'place' | 'question' | 'reveal' | 'bomb' | 'resolve' | 'end'
export type Dir = 'h' | 'v'

export interface BatallaCfg {
  minPerTeam: number
  maxPerTeam: number
  placeSeconds: number
  questionSeconds: number
  revealSeconds: number
  bombSeconds: number
  maxRounds: number
  /** Reloj global; arranca al empezar la colocación. */
  gameSeconds: number
  /** Bombas que recibe un equipo si TODOS sus jugadores aciertan (se reparte proporcional a los aciertos). */
  bombsPerRound: number
  /** Servidores por datacenter (los huecos los llenan bots). */
  fleet: number
  boardSize: number
  shipLength: number
  /**
   * Cada cuántas rondas hay "ronda relámpago ⚡": en ella, el más rápido de cada equipo que acierta convierte su
   * primera bomba en una bomba en cruz (5 celdas). 0 = sin cruz. Antes salía casi todas las rondas y era demasiado fuerte.
   */
  crossEvery: number
}

export interface Pregunta {
  id: string
  q: string
  /** opts[0] es la correcta; el host las baraja en cada ronda. */
  opts: [string, string, string, string]
  tema: string
}

export interface Player {
  id: string
  name: string
  team: TeamId
  lastSeen: number
  correct: number
  /** Suma de ms de las respuestas correctas (desempate por rapidez). */
  correctMs: number
  hits: number
  shots: number
  sunk: number
}

export interface Ship {
  id: string
  /** id del jugador o null si es un servidor bot. */
  owner: string | null
  name: string
  cells: number[]
}

export interface Board {
  ships: Ship[]
  /** Por celda: 0 = sin disparo, 1 = agua, 2 = tocado. */
  shots: number[]
}

export interface Shot { cell: number; hit: boolean }
export interface BombEvent {
  /** Equipo que dispara (la bomba cae en el datacenter rival). */
  team: TeamId
  by: string
  cross: boolean
  cells: Shot[]
  /** Nombres de los servidores que cayeron con esta bomba. */
  sunk: string[]
}

export type WinReason = 'flota' | 'celdas' | 'punteria' | 'rapidez' | 'empate'
export interface Result {
  winner: TeamId | 'draw'
  reason: WinReason
  score: Record<TeamId, number>
  mvp: string | null
}

export interface RoundQ { p: Pregunta; opts: string[]; ok: number }

export interface Game {
  cfg: BatallaCfg
  bank: Pregunta[]
  rng: () => number
  seed: number
  phase: Phase
  phaseStart: number
  deadline: number
  round: number
  gameStart: number
  gameEnd: number
  players: Record<string, Player>
  /** Orden de llegada (para listas estables). */
  order: string[]
  /** Ids que el facilitador sacó con ✕: el `hello` automático ya no los vuelve a meter. */
  kicked: string[]
  boards: Record<TeamId, Board>
  q: RoundQ | null
  answers: Record<string, { choice: number; ms: number }>
  bombs: Record<string, number>
  /** Fracción de bomba acumulada por equipo (ver teamBombs). */
  carry: Record<TeamId, number>
  /** Jugadores con bomba en cruz esta ronda (el más rápido de cada equipo). */
  cross: string[]
  aims: Record<string, number[]>
  events: BombEvent[]
  used: string[]
  result: Result | null
  /** Sube con cada cambio: sirve para saber cuándo difundir el estado. */
  seq: number
}

export const ONLINE_MS = 8000
export const LOBBY_DROP_MS = 15000
/** Cuando todos ya apuntaron / respondieron / colocaron, quedan estos ms para que se vea qué pasó. */
export const ALL_AIMED_GRACE_MS = 2500
export const ALL_ANSWERED_GRACE_MS = 1500
export const ALL_PLACED_GRACE_MS = 4000

/** ¿Esta ronda es relámpago (con bomba en cruz)? */
export const isCrossRound = (cfg: BatallaCfg, round: number) => cfg.crossEvery > 0 && round > 0 && round % cfg.crossEvery === 0

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffleWith<T>(a: readonly T[], rng: () => number): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

const emptyBoard = (size: number): Board => ({ ships: [], shots: Array(size * size).fill(0) })

export function createGame(cfg: BatallaCfg, bank: Pregunta[], seed = Date.now()): Game {
  return {
    cfg, bank, seed, rng: mulberry32(seed),
    phase: 'lobby', phaseStart: 0, deadline: Infinity, round: 0, gameStart: 0, gameEnd: Infinity,
    players: {}, order: [], kicked: [],
    boards: { A: emptyBoard(cfg.boardSize), B: emptyBoard(cfg.boardSize) },
    q: null, answers: {}, bombs: {}, carry: { A: 0, B: 0 }, cross: [], aims: {}, events: [], used: [], result: null, seq: 0,
  }
}

const bump = (g: Game) => { g.seq++; return true }

// ---------- Jugadores ----------

export const teamOf = (g: Game, t: TeamId) => g.order.map((id) => g.players[id]).filter((p) => p && p.team === t)
export const isOnline = (p: Player, now: number) => now - p.lastSeen < ONLINE_MS
const onlineOf = (g: Game, t: TeamId, now: number) => teamOf(g, t).filter((p) => isOnline(p, now))

export function cleanName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, 14)
}

/** Equipo con menos gente (conectada primero, luego total); empate → A. */
export function smallerTeam(g: Game, now: number): TeamId {
  const a = onlineOf(g, 'A', now).length, b = onlineOf(g, 'B', now).length
  if (a !== b) return a < b ? 'A' : 'B'
  return teamOf(g, 'A').length <= teamOf(g, 'B').length ? 'A' : 'B'
}

export type JoinResult = 'ok' | 'again' | 'full' | 'name' | 'kicked'

/**
 * Entra a la sala o vuelve a ella (recarga). En el lobby se asigna al equipo más chico; a mitad de partida
 * también, y si ese equipo tiene un servidor bot en pie, el recién llegado lo adopta.
 * `explicit` = el jugador tocó "¡Entrar!" (no es el `hello` automático): eso perdona un ✕ anterior.
 */
export function join(g: Game, id: string, rawName: string, now: number, explicit = true): JoinResult {
  const known = g.players[id]
  const name = cleanName(rawName)
  if (known) {
    known.lastSeen = now
    if (name && name !== known.name && g.phase === 'lobby') known.name = name
    bump(g)
    return 'again'
  }
  if (!name) return 'name'
  if (g.kicked.includes(id)) {
    if (!explicit) return 'kicked'
    g.kicked = g.kicked.filter((x) => x !== id)
  }
  const team = smallerTeam(g, now)
  if (teamOf(g, team).length >= g.cfg.maxPerTeam) return 'full'
  g.players[id] = { id, name, team, lastSeen: now, correct: 0, correctMs: 0, hits: 0, shots: 0, sunk: 0 }
  g.order.push(id)
  if (g.phase !== 'lobby' && g.phase !== 'place' && g.phase !== 'end') {
    const bot = g.boards[team].ships.find((s) => s.owner === null && !isSunk(g.boards[team], s))
    if (bot) { bot.owner = id; bot.name = g.players[id].name }
  }
  bump(g)
  return 'ok'
}

export function seen(g: Game, id: string, now: number): boolean {
  const p = g.players[id]
  if (!p) return false
  const wasOnline = isOnline(p, now)
  p.lastSeen = now
  if (!wasOnline) bump(g)
  return true
}

/** El facilitador cambia a alguien de equipo (solo en lobby; respeta el máximo). */
export function movePlayer(g: Game, id: string): boolean {
  const p = g.players[id]
  if (!p || g.phase !== 'lobby') return false
  const to = rival(p.team)
  if (teamOf(g, to).length >= g.cfg.maxPerTeam) return false
  p.team = to
  return bump(g)
}

export function removePlayer(g: Game, id: string): boolean {
  if (!g.players[id] || g.phase !== 'lobby') return false
  delete g.players[id]
  g.order = g.order.filter((x) => x !== id)
  return bump(g)
}

/** ✕ del facilitador: lo saca y no deja que el `hello` automático de su celular lo vuelva a meter. */
export function kickPlayer(g: Game, id: string): boolean {
  if (!removePlayer(g, id)) return false
  if (!g.kicked.includes(id)) g.kicked.push(id)
  return true
}

export function canStart(g: Game, now: number): boolean {
  return g.phase === 'lobby' && TEAMS.every((t) => onlineOf(g, t, now).length >= g.cfg.minPerTeam)
}

// ---------- Tablero ----------

export const cellRC = (size: number, cell: number) => [Math.floor(cell / size), cell % size] as const

/** Celdas de un barco anclado en `cell`; si se sale por el borde, se corre hacia adentro. */
export function shipCells(size: number, cell: number, dir: Dir, len = 2): number[] | null {
  if (!Number.isInteger(cell) || cell < 0 || cell >= size * size) return null
  let [r, c] = cellRC(size, cell)
  if (dir === 'h') c = Math.min(c, size - len)
  else r = Math.min(r, size - len)
  return Array.from({ length: len }, (_, i) => (dir === 'h' ? r * size + c + i : (r + i) * size + c))
}

export const isSunk = (b: Board, s: Ship) => s.cells.every((c) => b.shots[c] === 2)
export const fleetDown = (b: Board) => b.ships.length > 0 && b.ships.every((s) => isSunk(b, s))
export const hitsOn = (b: Board) => b.shots.reduce((n, s) => n + (s === 2 ? 1 : 0), 0)
const occupied = (b: Board, except?: string) => new Set(b.ships.filter((s) => s.id !== except).flatMap((s) => s.cells))

export function canPlace(g: Game, team: TeamId, cells: number[] | null, shipId?: string): boolean {
  if (!cells) return false
  const occ = occupied(g.boards[team], shipId)
  return cells.every((c) => c >= 0 && c < g.cfg.boardSize ** 2 && !occ.has(c))
}

/** El jugador coloca (o mueve) su servidor. Solo en la fase de colocación. */
export function place(g: Game, id: string, cell: number, dir: Dir): boolean {
  const p = g.players[id]
  if (!p || g.phase !== 'place' || (dir !== 'h' && dir !== 'v')) return false
  const cells = shipCells(g.cfg.boardSize, cell, dir, g.cfg.shipLength)
  const b = g.boards[p.team]
  const mine = b.ships.find((s) => s.owner === id)
  if (!canPlace(g, p.team, cells, mine?.id)) return false
  if (mine) mine.cells = cells!
  else b.ships.push({ id: `s-${id}`, owner: id, name: p.name, cells: cells! })
  return bump(g)
}

function randomPlacement(g: Game, team: TeamId): number[] {
  const n = g.cfg.boardSize ** 2
  for (let i = 0; i < 400; i++) {
    const cells = shipCells(g.cfg.boardSize, Math.floor(g.rng() * n), g.rng() < 0.5 ? 'h' : 'v', g.cfg.shipLength)
    if (canPlace(g, team, cells)) return cells!
  }
  for (let c = 0; c < n; c++) for (const d of ['h', 'v'] as const) {
    const cells = shipCells(g.cfg.boardSize, c, d, g.cfg.shipLength)
    if (canPlace(g, team, cells)) return cells!
  }
  throw new Error('No hay espacio en el datacenter')
}

/** Cierra la colocación: barcos al azar para quien no colocó y bots hasta completar la flota. */
export function finishPlacement(g: Game) {
  for (const t of TEAMS) {
    const b = g.boards[t]
    const ids = new Set(teamOf(g, t).map((p) => p.id))
    b.ships = b.ships.filter((s) => s.owner && ids.has(s.owner))
    for (const p of teamOf(g, t)) {
      if (b.ships.length >= g.cfg.fleet) break
      if (!b.ships.some((s) => s.owner === p.id)) b.ships.push({ id: `s-${p.id}`, owner: p.id, name: p.name, cells: randomPlacement(g, t) })
    }
    for (let i = 1; b.ships.length < g.cfg.fleet; i++) {
      b.ships.push({ id: `bot-${t}-${i}`, owner: null, name: `Bot ${i}`, cells: randomPlacement(g, t) })
    }
  }
}

// ---------- Fases ----------

function setPhase(g: Game, phase: Phase, now: number, seconds: number) {
  g.phase = phase
  g.phaseStart = now
  g.deadline = seconds === Infinity ? Infinity : now + seconds * 1000
  bump(g)
}

export function start(g: Game, now: number): boolean {
  if (!canStart(g, now)) return false
  // Fuera los que no están conectados: no ocupan barco.
  for (const id of [...g.order]) if (!isOnline(g.players[id], now)) removePlayer(g, id)
  g.boards = { A: emptyBoard(g.cfg.boardSize), B: emptyBoard(g.cfg.boardSize) }
  g.round = 0
  g.result = null
  g.events = []
  g.carry = { A: 0, B: 0 }
  g.gameStart = now
  g.gameEnd = now + g.cfg.gameSeconds * 1000
  for (const p of Object.values(g.players)) Object.assign(p, { correct: 0, correctMs: 0, hits: 0, shots: 0, sunk: 0 })
  setPhase(g, 'place', now, g.cfg.placeSeconds)
  return true
}

function pickQuestion(g: Game): Pregunta {
  let pool = g.bank.filter((p) => !g.used.includes(p.id))
  if (!pool.length) { g.used = []; pool = g.bank }
  const p = pool[Math.floor(g.rng() * pool.length)]
  g.used.push(p.id)
  return p
}

function startQuestion(g: Game, now: number) {
  g.round++
  const p = pickQuestion(g)
  const order = shuffleWith([0, 1, 2, 3], g.rng)
  g.q = { p, opts: order.map((i) => p.opts[i]), ok: order.indexOf(0) }
  g.answers = {}
  g.bombs = {}
  g.aims = {}
  g.cross = []
  g.events = []
  setPhase(g, 'question', now, g.cfg.questionSeconds)
}

export function answer(g: Game, id: string, round: number, choice: number, now: number): boolean {
  const p = g.players[id]
  if (!p || g.phase !== 'question' || round !== g.round || g.answers[id]) return false
  if (!Number.isInteger(choice) || choice < 0 || choice > 3) return false
  g.answers[id] = { choice, ms: Math.max(0, now - g.phaseStart) }
  p.lastSeen = now
  return bump(g)
}

/** Quién está "en juego" esta ronda: conectado o ya respondió. */
const inRound = (g: Game, t: TeamId, now: number) => teamOf(g, t).filter((p) => isOnline(p, now) || g.answers[p.id])

/**
 * Bombas por equipo: bombsPerRound × (fracción del equipo que acertó). La parte decimal se guarda (`carry`) para la
 * siguiente ronda, así un equipo chico recibe en promedio exactamente lo mismo que uno grande con igual tasa de acierto.
 * Todo el que acierta recibe al menos 1 bomba (si eso adelanta bombas, el `carry` queda negativo).
 */
export function teamBombs(cfg: BatallaCfg, correct: number, present: number, carry: number): { bombs: number; carry: number } {
  if (!present || !correct) return { bombs: 0, carry }
  const raw = (cfg.bombsPerRound * correct) / present + carry
  const bombs = Math.max(correct, Math.floor(raw + 1e-9))
  return { bombs, carry: raw - bombs }
}

function closeQuestion(g: Game, now: number) {
  const q = g.q!
  for (const t of TEAMS) {
    const present = inRound(g, t, now)
    const right = present
      .filter((p) => g.answers[p.id]?.choice === q.ok)
      .sort((a, b) => g.answers[a.id].ms - g.answers[b.id].ms)
    for (const p of right) {
      p.correct++
      p.correctMs += g.answers[p.id].ms
      g.bombs[p.id] = 1
    }
    const tb = teamBombs(g.cfg, right.length, present.length, g.carry[t])
    g.carry[t] = tb.carry
    let extra = tb.bombs - right.length
    if (right.length && isCrossRound(g.cfg, g.round)) g.cross.push(right[0].id)
    // Las bombas extra (equipos chicos) van primero a los más rápidos.
    for (let i = 0; extra > 0; i++, extra--) g.bombs[right[i % right.length].id]++
  }
  setPhase(g, 'reveal', now, g.cfg.revealSeconds)
}

const anyBombs = (g: Game) => Object.values(g.bombs).some((n) => n > 0)

export function aim(g: Game, id: string, round: number, cell: number, now: number): boolean {
  const p = g.players[id]
  if (!p || g.phase !== 'bomb' || round !== g.round) return false
  const n = g.bombs[id] ?? 0
  const size = g.cfg.boardSize
  if (!n || !Number.isInteger(cell) || cell < 0 || cell >= size * size) return false
  const mine = g.aims[id] ?? []
  p.lastSeen = now
  if (mine.includes(cell)) {
    g.aims[id] = mine.filter((c) => c !== cell)
    return bump(g)
  }
  if (g.boards[rival(p.team)].shots[cell]) return false
  const mate = teamOf(g, p.team).some((m) => m.id !== id && g.aims[m.id]?.includes(cell))
  if (mate) return false
  g.aims[id] = [...mine, cell].slice(-n)
  return bump(g)
}

function allAimed(g: Game, now: number) {
  return Object.entries(g.bombs).every(([id, n]) => !n || !isOnline(g.players[id], now) || (g.aims[id]?.length ?? 0) >= n)
}

export function crossCells(size: number, cell: number): number[] {
  const [r, c] = cellRC(size, cell)
  return [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
    .filter(([y, x]) => y >= 0 && x >= 0 && y < size && x < size)
    .map(([y, x]) => y * size + x)
}

function resolveBombs(g: Game, now: number) {
  const size = g.cfg.boardSize
  const perTeam: Record<TeamId, BombEvent[]> = { A: [], B: [] }
  for (const t of TEAMS) {
    const board = g.boards[rival(t)]
    const shooters = teamOf(g, t)
      .filter((p) => g.aims[p.id]?.length)
      .sort((a, b) => (g.answers[a.id]?.ms ?? 0) - (g.answers[b.id]?.ms ?? 0))
    for (const p of shooters) {
      g.aims[p.id].forEach((center, k) => {
        const cross = g.cross.includes(p.id) && k === 0
        const cells: Shot[] = []
        for (const c of cross ? crossCells(size, center) : [center]) {
          if (board.shots[c]) continue
          const ship = board.ships.find((s) => s.cells.includes(c))
          board.shots[c] = ship ? 2 : 1
          cells.push({ cell: c, hit: !!ship })
          p.shots++
          if (ship) p.hits++
        }
        if (!cells.length) return
        const sunk: string[] = []
        for (const s of board.ships) {
          if (isSunk(board, s) && cells.some((x) => s.cells.includes(x.cell))) { sunk.push(s.name); p.sunk++ }
        }
        perTeam[t].push({ team: t, by: p.id, cross, cells, sunk })
      })
    }
  }
  // Intercala las explosiones de ambos equipos para la animación.
  const evs: BombEvent[] = []
  for (let i = 0; i < Math.max(perTeam.A.length, perTeam.B.length); i++) {
    if (perTeam.A[i]) evs.push(perTeam.A[i])
    if (perTeam.B[i]) evs.push(perTeam.B[i])
  }
  g.events = evs
  setPhase(g, 'resolve', now, resolveSeconds(evs.length))
}

/**
 * Duración de la animación de explosiones en la laptop: ~0,85 s por bomba para que se lea cada una,
 * más ~2 s al final para el resumen de la ronda.
 */
export const resolveSeconds = (n: number) => Math.min(12, Math.max(4.5, 3.2 + 0.85 * n))

export function computeResult(g: Game): Result {
  const score = { A: hitsOn(g.boards.B), B: hitsOn(g.boards.A) }
  const downA = fleetDown(g.boards.B), downB = fleetDown(g.boards.A)
  const ps = Object.values(g.players)
  const mvp = ps.filter((p) => p.hits > 0).sort((a, b) => b.hits - a.hits || b.sunk - a.sunk || b.correct - a.correct || a.correctMs - b.correctMs)[0]?.id ?? null
  const res = (winner: TeamId | 'draw', reason: WinReason): Result => ({ winner, reason, score, mvp })
  if (downA !== downB) return res(downA ? 'A' : 'B', 'flota')
  if (score.A !== score.B) return res(score.A > score.B ? 'A' : 'B', 'celdas')
  const acc = (t: TeamId) => {
    const s = teamOf(g, t).reduce((n, p) => n + p.shots, 0)
    return s ? score[t] / s : 0
  }
  if (Math.abs(acc('A') - acc('B')) > 1e-9) return res(acc('A') > acc('B') ? 'A' : 'B', 'punteria')
  const avg = (t: TeamId) => {
    const ps2 = teamOf(g, t), k = ps2.reduce((n, p) => n + p.correct, 0)
    return k ? ps2.reduce((n, p) => n + p.correctMs, 0) / k : Infinity
  }
  if (avg('A') !== avg('B')) return res(avg('A') < avg('B') ? 'A' : 'B', 'rapidez')
  return res('draw', 'empate')
}

export function finish(g: Game, now: number) {
  if (g.phase === 'lobby' || g.phase === 'end') return false
  if (g.phase === 'place') finishPlacement(g)
  g.result = computeResult(g)
  g.q = g.phase === 'question' ? null : g.q
  setPhase(g, 'end', now, Infinity)
  return true
}

function afterRound(g: Game, now: number) {
  if (fleetDown(g.boards.A) || fleetDown(g.boards.B) || g.round >= g.cfg.maxRounds || now >= g.gameEnd) finish(g, now)
  else startQuestion(g, now)
}

/** Avanza a la siguiente fase (al vencer el tiempo o cuando el facilitador salta). */
export function advance(g: Game, now: number): boolean {
  switch (g.phase) {
    case 'place': finishPlacement(g); startQuestion(g, now); return true
    case 'question': closeQuestion(g, now); return true
    case 'reveal':
      if (anyBombs(g)) setPhase(g, 'bomb', now, g.cfg.bombSeconds)
      else afterRound(g, now)
      return true
    case 'bomb': resolveBombs(g, now); return true
    case 'resolve': afterRound(g, now); return true
    default: return false
  }
}

/** Reloj del host. Devuelve true si algo cambió. */
export function tick(g: Game, now: number): boolean {
  if (g.phase === 'lobby') {
    let changed = false
    for (const id of [...g.order]) if (now - g.players[id].lastSeen > LOBBY_DROP_MS) changed = removePlayer(g, id) || changed
    return changed
  }
  if (g.phase === 'end') return false
  if (now >= g.deadline) return advance(g, now)
  if (g.phase === 'question') {
    const everyone = TEAMS.flatMap((t) => onlineOf(g, t, now))
    if (everyone.length && everyone.every((p) => g.answers[p.id]) && g.deadline > now + ALL_ANSWERED_GRACE_MS) {
      g.deadline = now + ALL_ANSWERED_GRACE_MS
      return bump(g)
    }
  }
  if (g.phase === 'place') {
    const everyone = TEAMS.flatMap((t) => onlineOf(g, t, now))
    const placed = (p: Player) => g.boards[p.team].ships.some((s) => s.owner === p.id)
    if (everyone.length && everyone.every(placed) && g.deadline > now + ALL_PLACED_GRACE_MS) { g.deadline = now + ALL_PLACED_GRACE_MS; return bump(g) }
  }
  if (g.phase === 'bomb' && allAimed(g, now) && g.deadline > now + ALL_AIMED_GRACE_MS) {
    g.deadline = now + ALL_AIMED_GRACE_MS
    return bump(g)
  }
  return false
}

/** Vuelve al lobby con los mismos jugadores (revancha). */
export function toLobby(g: Game, now: number) {
  g.boards = { A: emptyBoard(g.cfg.boardSize), B: emptyBoard(g.cfg.boardSize) }
  g.q = null
  g.answers = {}
  g.bombs = {}
  g.aims = {}
  g.events = []
  g.result = null
  g.round = 0
  g.gameEnd = Infinity
  setPhase(g, 'lobby', now, Infinity)
}

// ---------- Snapshot que se difunde a los celulares ----------

export interface SnapPlayer {
  i: string; n: string; t: TeamId
  on: 0 | 1
  /** Respondió esta ronda. */
  a: 0 | 1
  /** Bombas esta ronda (desde la revelación). */
  b: number
  /** Eligió (desde la revelación). */
  ch: number
  k: number; h: number; s: number
}
export interface Snap {
  v: 1
  seq: number
  ph: Phase
  /** ms restantes de la fase al enviar (null = sin límite). */
  left: number | null
  /** ms restantes del reloj global. */
  gl: number | null
  rd: number
  mr: number
  sz: number
  /** Esta ronda es relámpago (cruz ⚡). */
  xr: 0 | 1
  /** La próxima ronda es relámpago. */
  xn: 0 | 1
  ps: SnapPlayer[]
  /** Barcos por datacenter: [dueño | '', nombre, ...celdas]. */
  sh: Record<TeamId, (string | number)[][]>
  /** Disparos por datacenter: '.', 'o' (agua), 'x' (tocado). */
  st: Record<TeamId, string>
  q: { id: string; text: string; opts: string[]; ok: number | null; tema: string } | null
  cross: string[]
  am: Record<string, number[]>
  ev: BombEvent[]
  res: Result | null
}

export function snapshot(g: Game, now: number): Snap {
  const reveal = g.phase !== 'question'
  return {
    v: 1, seq: g.seq, ph: g.phase,
    left: g.deadline === Infinity ? null : Math.max(0, g.deadline - now),
    gl: g.gameEnd === Infinity ? null : Math.max(0, g.gameEnd - now),
    rd: g.round, mr: g.cfg.maxRounds, sz: g.cfg.boardSize,
    xr: isCrossRound(g.cfg, g.round) ? 1 : 0, xn: isCrossRound(g.cfg, g.round + 1) ? 1 : 0,
    ps: g.order.map((id) => {
      const p = g.players[id]
      return {
        i: id, n: p.name, t: p.team, on: isOnline(p, now) ? 1 : 0, a: g.answers[id] ? 1 : 0,
        b: g.bombs[id] ?? 0, ch: reveal ? g.answers[id]?.choice ?? -1 : -1, k: p.correct, h: p.hits, s: p.sunk,
      }
    }),
    sh: { A: shipsOut(g.boards.A), B: shipsOut(g.boards.B) },
    st: { A: shotsOut(g.boards.A), B: shotsOut(g.boards.B) },
    q: g.q && g.phase !== 'lobby' ? { id: g.q.p.id, text: g.q.p.q, opts: g.q.opts, ok: reveal ? g.q.ok : null, tema: g.q.p.tema } : null,
    cross: g.cross,
    am: g.phase === 'bomb' ? g.aims : {},
    ev: g.phase === 'resolve' || g.phase === 'end' ? g.events : [],
    res: g.result,
  }
}

const shipsOut = (b: Board) => b.ships.map((s) => [s.owner ?? '', s.name, ...s.cells])
const shotsOut = (b: Board) => b.shots.map((s) => '.ox'[s]).join('')

/** Utilidades para leer el snapshot en el celular/laptop. */
export function snapShips(s: Snap, t: TeamId) {
  const shots = s.st[t]
  return s.sh[t].map(([owner, name, ...cells]) => ({
    owner: String(owner), name: String(name), cells: cells as number[],
    sunk: (cells as number[]).every((c) => shots[c] === 'x'),
  }))
}
