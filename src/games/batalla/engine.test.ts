import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  advance, aim, answer, canStart, computeResult, createGame, crossCells, finish, finishPlacement, fleetDown, join, kickPlayer, movePlayer,
  place, removePlayer, seen, shipCells, snapshot, start, teamBombs, teamOf, tick, toLobby, isCrossRound, ONLINE_MS, LOBBY_DROP_MS,
  ALL_AIMED_GRACE_MS, ALL_ANSWERED_GRACE_MS, ALL_PLACED_GRACE_MS,
  type BatallaCfg, type Game, type Pregunta, type TeamId,
} from './engine.ts'
import { CFG_SIM, resumir, simulate } from './simulador.ts'
import { PREGUNTAS } from '../../data/batalla/preguntas.ts'
import { EQUIPOS, FRASES, FINAL } from '../../data/batalla/textos.ts'

const CFG: BatallaCfg = { ...CFG_SIM }
/** Para probar la cruz sin jugar 3 rondas: todas las rondas son relámpago. */
const CFG_CRUZ: BatallaCfg = { ...CFG, crossEvery: 1 }
const BANK: Pregunta[] = Array.from({ length: 10 }, (_, i) => ({ id: `q${i}`, q: `¿${i}?`, opts: ['ok', 'b', 'c', 'd'], tema: 't' }))

/** Partida con a + b jugadores ya en la colocación. ids: a0.., b0.. */
function setup(a: number, b: number, cfg: BatallaCfg = CFG, t = 1000): Game {
  const g = createGame(cfg, BANK, 42)
  for (let i = 0; i < Math.max(a, b); i++) {
    if (i < a) { join(g, `a${i}`, `A${i}`, t); g.players[`a${i}`].team = 'A' }
    if (i < b) { join(g, `b${i}`, `B${i}`, t); g.players[`b${i}`].team = 'B' }
  }
  assert.ok(start(g, t))
  return g
}
const ids = (g: Game, t: TeamId) => teamOf(g, t).map((p) => p.id)
const keepAlive = (g: Game, now: number) => Object.keys(g.players).forEach((id) => seen(g, id, now))

/** Lleva la partida a la fase de bombardeo con estas respuestas (true = acierta). */
function toBomb(g: Game, right: Record<string, boolean>, now: number) {
  if (g.phase === 'place') advance(g, now)
  assert.equal(g.phase, 'question')
  let t = now
  for (const [id, ok] of Object.entries(right)) answer(g, id, g.round, ok ? g.q!.ok : (g.q!.ok + 1) % 4, (t += 500))
  if (g.phase === 'question') advance(g, t)
  assert.equal(g.phase, 'reveal')
  advance(g, t)
  return t
}

test('entrar: reparte al equipo más chico, respeta el máximo y reconoce recargas', () => {
  const g = createGame(CFG, BANK, 1)
  for (let i = 0; i < 8; i++) assert.equal(join(g, `p${i}`, ` Jugador   ${i} `, 0), 'ok')
  assert.equal(ids(g, 'A').length, 4)
  assert.equal(ids(g, 'B').length, 4)
  assert.equal(g.players.p0.name, 'Jugador 0')
  assert.equal(join(g, 'p9', 'Otro', 0), 'full')
  assert.equal(join(g, 'p0', 'Jugador 0', 10), 'again')
  assert.equal(g.order.length, 8)
  assert.equal(join(createGame(CFG, BANK), 'x', '   ', 0), 'name')
})

test('lobby: mover de equipo, quitar, y se cae quien se desconecta', () => {
  const g = createGame(CFG, BANK, 1)
  join(g, 'a', 'Ana', 0); join(g, 'b', 'Beto', 0); join(g, 'c', 'Caro', 0)
  assert.equal(g.players.c.team, 'A')
  assert.ok(movePlayer(g, 'c'))
  assert.equal(g.players.c.team, 'B')
  assert.ok(removePlayer(g, 'b'))
  assert.equal(g.order.join(), 'a,c')
  seen(g, 'a', LOBBY_DROP_MS)
  tick(g, LOBBY_DROP_MS + 10)
  assert.deepEqual(g.order, ['a'])
  assert.ok(!canStart(g, LOBBY_DROP_MS + 10), 'necesita al menos 1 por equipo')
})

test('lobby: el ✕ no se deshace con el hello automático, pero sí si vuelve a tocar Entrar', () => {
  const g = createGame(CFG, BANK, 1)
  join(g, 'a', 'Ana', 0); join(g, 't', 'Troll', 0)
  assert.ok(kickPlayer(g, 't'))
  assert.equal(join(g, 't', 'Troll', 100, false), 'kicked', 'hello automático: rechazado')
  assert.equal(g.order.join(), 'a')
  assert.equal(join(g, 't', 'Troll', 200), 'ok', 'tocó Entrar otra vez')
  assert.deepEqual(g.kicked, [])
  start(g, 300)
  assert.ok(!kickPlayer(g, 'a'), 'a mitad de partida no se saca a nadie')
})

test('colocación: valida bordes, superposición y permite moverse', () => {
  const g = setup(2, 1)
  assert.deepEqual(shipCells(6, 5, 'h'), [4, 5], 'en el borde se corre hacia adentro')
  assert.deepEqual(shipCells(6, 35, 'v'), [29, 35])
  assert.equal(shipCells(6, 36, 'h'), null)
  assert.ok(place(g, 'a0', 0, 'h'))
  assert.ok(!place(g, 'a1', 1, 'v'), 'choca con el de a0')
  assert.ok(place(g, 'a1', 6, 'h'))
  assert.ok(place(g, 'a0', 0, 'h'), 'puede re-colocarse sobre sí mismo')
  assert.ok(place(g, 'a0', 12, 'v'))
  assert.ok(!place(g, 'a0', -1, 'h'))
  assert.ok(!place(g, 'a0', 3, 'x' as never))
  assert.ok(!place(g, 'zz', 20, 'h'), 'jugador desconocido')
  assert.ok(place(g, 'b0', 0, 'h'), 'otro datacenter, otra grilla')
  advance(g, 2000)
  assert.ok(!place(g, 'a0', 30, 'h'), 'fuera de fase')
  for (const t of ['A', 'B'] as const) {
    const ships = g.boards[t].ships
    assert.equal(ships.length, CFG.fleet, 'bots completan la flota')
    const cells = ships.flatMap((s) => s.cells)
    assert.equal(new Set(cells).size, cells.length, 'sin superposición')
  }
  assert.equal(g.boards.A.ships.filter((s) => s.owner === null).length, 2)
  assert.equal(g.boards.B.ships.filter((s) => s.owner === null).length, 3)
})

test('la colocación termina antes si todos colocaron', () => {
  const g = setup(1, 1)
  place(g, 'a0', 0, 'h')
  place(g, 'b0', 0, 'h')
  assert.ok(tick(g, 1100))
  assert.ok(g.deadline <= 1100 + ALL_PLACED_GRACE_MS)
  tick(g, 1100 + ALL_PLACED_GRACE_MS + 100)
  assert.equal(g.phase, 'question')
})

test('pregunta: una respuesta por jugador, cierra cuando todos respondieron y no filtra la respuesta', () => {
  const g = setup(2, 2)
  advance(g, 2000)
  assert.equal(snapshot(g, 2000).q!.ok, null, 'la correcta no viaja durante la pregunta')
  assert.ok(answer(g, 'a0', 1, 0, 2100))
  assert.ok(!answer(g, 'a0', 1, 1, 2200), 'no se cambia la respuesta')
  assert.ok(!answer(g, 'a1', 2, 1, 2200), 'ronda equivocada')
  assert.ok(!answer(g, 'a1', 1, 7, 2200), 'opción inválida')
  answer(g, 'a1', 1, 1, 2300); answer(g, 'b0', 1, 2, 2300)
  keepAlive(g, 2400)
  assert.ok(!tick(g, 2400))
  answer(g, 'b1', 1, 3, 2500)
  assert.ok(tick(g, 2500))
  assert.equal(g.phase, 'question', 'todos respondieron: queda un respiro para verlo')
  assert.ok(g.deadline <= 2500 + ALL_ANSWERED_GRACE_MS)
  tick(g, 2500 + ALL_ANSWERED_GRACE_MS)
  assert.equal(g.phase, 'reveal')
  assert.equal(typeof snapshot(g, 2500 + ALL_ANSWERED_GRACE_MS).q!.ok, 'number')
})

test('un desconectado no bloquea la pregunta ni el bombardeo', () => {
  const g = setup(2, 1)
  advance(g, 2000)
  const t = 2000 + ONLINE_MS + 100
  seen(g, 'a0', t); seen(g, 'b0', t) // a1 se fue
  answer(g, 'a0', 1, g.q!.ok, t); answer(g, 'b0', 1, g.q!.ok, t)
  tick(g, t)
  tick(g, t + ALL_ANSWERED_GRACE_MS)
  assert.equal(g.phase, 'reveal')
  advance(g, t)
  assert.equal(g.phase, 'bomb')
  const b = g.bombs
  for (const id of Object.keys(b)) for (let k = 0, c = 0; k < b[id]; c++) if (aim(g, id, 1, c + (id === 'b0' ? 0 : 18), t)) k++
  assert.ok(tick(g, t + 10))
  assert.ok(g.deadline <= t + 10 + ALL_AIMED_GRACE_MS, 'todos apuntaron: se acorta')
})

test('bombas: proporcionales al acierto del equipo, con fracción guardada y mínimo 1 por acierto', () => {
  assert.deepEqual(teamBombs(CFG, 0, 4, 0), { bombs: 0, carry: 0 })
  assert.deepEqual(teamBombs(CFG, 4, 4, 0), { bombs: CFG.bombsPerRound, carry: 0 })
  assert.deepEqual(teamBombs(CFG, 1, 1, 0), { bombs: CFG.bombsPerRound, carry: 0 })
  const r = teamBombs({ ...CFG, bombsPerRound: 6 }, 1, 4, 0)
  assert.equal(r.bombs, 1)
  assert.equal(r.carry, 0.5)
  assert.equal(teamBombs({ ...CFG, bombsPerRound: 6 }, 1, 4, r.carry).bombs, 2, 'la fracción guardada se cobra después')
  assert.ok(teamBombs({ ...CFG, bombsPerRound: 1 }, 3, 3, 0).bombs >= 3, 'cada acierto tiene su bomba')
})

test('cruz: solo en las rondas relámpago (cada crossEvery rondas)', () => {
  assert.equal(CFG.crossEvery, 3)
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].filter((r) => isCrossRound(CFG, r)), [3, 6])
  assert.ok(!isCrossRound({ ...CFG, crossEvery: 0 }, 3), '0 = sin cruz')
  const g = setup(2, 2)
  let t = toBomb(g, { a0: true, a1: true, b0: true, b1: true }, 2000)
  assert.deepEqual(g.cross, [], 'ronda 1: sin cruz')
  advance(g, t); advance(g, (t += 5000)) // resolución → ronda 2
  t = toBomb(g, { a0: true, a1: true, b0: true, b1: true }, t)
  assert.deepEqual(g.cross, [], 'ronda 2: sin cruz')
  advance(g, t); advance(g, (t += 5000))
  assert.equal(g.round, 3)
  assert.equal(snapshot(g, t).xr, 1, 'el celular sabe que es ronda relámpago')
  toBomb(g, { a1: true, a0: true, b0: false, b1: true }, t)
  assert.deepEqual(g.cross.sort(), ['a1', 'b1'], 'ronda 3: el más rápido de cada equipo que acertó')
})

test('bombas: el más rápido de cada equipo recibe la cruz y las extra van primero a los rápidos', () => {
  const g = setup(4, 1, { ...CFG_CRUZ, bombsPerRound: 6 })
  toBomb(g, { a2: true, a0: true, a1: true, a3: false, b0: true }, 2000)
  // A: 3 aciertos de 4 → 4,5 bombas → 4 (+0,5 guardado); la cruz es para a2 (el más rápido) y la extra también.
  assert.deepEqual(g.cross.sort(), ['a2', 'b0'])
  assert.equal(g.bombs.a2 + g.bombs.a0 + g.bombs.a1, 4)
  assert.equal(g.bombs.a2, 2)
  assert.equal(g.bombs.a3, undefined)
  // B: 1 de 1 → 6 bombas para b0 (la primera, en cruz).
  assert.equal(g.bombs.b0, 6)
  assert.equal(g.carry.A, 0.5)
})

test('apuntar: valida derecho, rango, celdas ya disparadas y miras de compañeros', () => {
  const g = setup(2, 1)
  const t = toBomb(g, { a0: true, a1: true, b0: false }, 2000)
  assert.equal(g.phase, 'bomb')
  assert.ok(!aim(g, 'b0', 1, 0, t), 'sin bomba no dispara')
  assert.ok(!aim(g, 'a0', 1, 99, t), 'fuera del tablero')
  assert.ok(!aim(g, 'a0', 0, 3, t), 'ronda equivocada')
  assert.ok(aim(g, 'a0', 1, 3, t))
  assert.ok(!aim(g, 'a1', 1, 3, t), 'un compañero ya apuntó ahí')
  assert.ok(aim(g, 'a0', 1, 3, t), 'tocar la misma celda quita la mira')
  assert.deepEqual(g.aims.a0, [])
  const n = g.bombs.a0
  for (let c = 0; c < n + 2; c++) aim(g, 'a0', 1, 10 + c, t)
  assert.equal(g.aims.a0.length, n, 'nunca más miras que bombas')
  g.boards.B.shots[20] = 1
  assert.ok(!aim(g, 'a1', 1, 20, t), 'celda ya disparada')
})

test('disparos: agua, tocado, hundido con nombre y bomba en cruz', () => {
  const g = setup(1, 1, CFG_CRUZ)
  place(g, 'a0', 0, 'h')
  place(g, 'b0', 14, 'h') // celdas 14 y 15
  const t = toBomb(g, { a0: true, b0: false }, 2000)
  const bots = g.boards.B.ships.filter((s) => s.owner === null)
  for (const s of bots) s.cells = s.cells.map((c) => c) // sin cambios: solo nos aseguramos que existan
  assert.ok(g.cross.includes('a0'))
  aim(g, 'a0', 1, 8, t) // la cruz: 8 + 2, 14, 7, 9 → toca 14
  const free = g.boards.B.shots.map((_, c) => c).filter((c) => ![2, 7, 8, 9, 14, 15].includes(c) && !g.boards.B.ships.some((s) => s.cells.includes(c)))
  aim(g, 'a0', 1, free[0], t)
  aim(g, 'a0', 1, 15, t)
  advance(g, t)
  assert.equal(g.phase, 'resolve')
  const [cruz, ...rest] = g.events
  assert.ok(cruz.cross)
  assert.deepEqual(cruz.cells.map((c) => c.cell).sort((a, b) => a - b), crossCells(6, 8).sort((a, b) => a - b))
  assert.ok(cruz.cells.some((c) => c.cell === 14 && c.hit))
  assert.equal(rest[0].cells[0].hit, false, 'agua')
  assert.deepEqual(rest[1].sunk, ['B0'], 'hundido con el nombre del dueño')
  assert.equal(g.players.a0.sunk, 1)
  assert.ok(g.players.a0.hits >= 2)
  assert.deepEqual(crossCells(6, 0).sort((a, b) => a - b), [0, 1, 6], 'la cruz se recorta en la esquina')
})

test('victoria: flota hundida termina la partida al acabar la animación', () => {
  const g = setup(1, 1)
  const t = toBomb(g, { a0: true, b0: false }, 2000)
  for (const s of g.boards.B.ships) for (const c of s.cells) g.boards.B.shots[c] = 2
  assert.ok(fleetDown(g.boards.B))
  advance(g, t) // resolve
  advance(g, t + 3000)
  assert.equal(g.phase, 'end')
  assert.equal(g.result!.winner, 'A')
  assert.equal(g.result!.reason, 'flota')
  assert.equal(g.result!.score.A, CFG.fleet * 2)
})

test('desempates: celdas, luego puntería, luego rapidez, luego empate', () => {
  const g = setup(1, 1)
  advance(g, 2000)
  finishPlacement(g)
  const hitB = (n: number) => { let k = 0; for (const s of g.boards.B.ships) for (const c of s.cells) if (k++ < n) g.boards.B.shots[c] = 2 }
  const hitA = (n: number) => { let k = 0; for (const s of g.boards.A.ships) for (const c of s.cells) if (k++ < n) g.boards.A.shots[c] = 2 }
  hitB(3); hitA(2)
  assert.deepEqual([computeResult(g).winner, computeResult(g).reason], ['A', 'celdas'])
  hitA(3)
  g.players.a0.shots = 6; g.players.b0.shots = 4
  assert.deepEqual([computeResult(g).winner, computeResult(g).reason], ['B', 'punteria'])
  g.players.a0.shots = 4
  g.players.a0.correct = 2; g.players.a0.correctMs = 6000
  g.players.b0.correct = 2; g.players.b0.correctMs = 8000
  assert.deepEqual([computeResult(g).winner, computeResult(g).reason], ['A', 'rapidez'])
  g.players.b0.correctMs = 6000
  assert.deepEqual([computeResult(g).winner, computeResult(g).reason], ['draw', 'empate'])
  // Las dos flotas caen en la misma ronda: decide la puntería.
  hitA(8); hitB(8)
  g.players.a0.shots = 12; g.players.b0.shots = 10
  assert.deepEqual([computeResult(g).winner, computeResult(g).reason], ['B', 'punteria'])
})

test('fin por rondas o por reloj; terminar a mano; MVP', () => {
  const g = setup(1, 1, { ...CFG, maxRounds: 2 })
  let t = toBomb(g, { a0: true, b0: false }, 2000)
  const target = g.boards.B.ships[0].cells[0]
  aim(g, 'a0', 1, target, t)
  advance(g, t); advance(g, (t += 3000))
  assert.equal(g.round, 2)
  t = toBomb(g, { a0: false, b0: false }, t)
  assert.equal(g.phase, 'end', 'nadie acertó en la última ronda: se salta el bombardeo y termina')
  const g2 = setup(1, 1, { ...CFG, maxRounds: 2 })
  t = toBomb(g2, { a0: false, b0: false }, 2000)
  toBomb(g2, { a0: false, b0: false }, t)
  assert.equal(g2.phase, 'end')
  assert.equal(g2.result!.winner, 'draw')

  const g3 = setup(1, 1, { ...CFG, gameSeconds: 5 })
  t = toBomb(g3, { a0: true, b0: false }, 2000)
  aim(g3, 'a0', 1, g3.boards.B.ships[1].cells[0], t)
  advance(g3, t); advance(g3, t + 9000)
  assert.equal(g3.phase, 'end', 'se acabó el reloj global')
  assert.equal(g3.result!.winner, 'A')
  assert.equal(g3.result!.mvp, 'a0')

  const g4 = setup(2, 2)
  advance(g4, 2000)
  assert.ok(finish(g4, 2100))
  assert.equal(g4.phase, 'end')
  assert.ok(!finish(g4, 2200))
  toLobby(g4, 2300)
  assert.equal(g4.phase, 'lobby')
  assert.equal(g4.order.length, 4, 'la revancha conserva a los jugadores')
})

test('jugador que entra tarde adopta un servidor bot; recarga no duplica', () => {
  const g = setup(2, 1)
  advance(g, 2000)
  assert.equal(join(g, 'nuevo', 'Nico', 2100), 'ok')
  assert.equal(g.players.nuevo.team, 'B')
  assert.ok(g.boards.B.ships.some((s) => s.owner === 'nuevo' && s.name === 'Nico'))
  assert.equal(join(g, 'nuevo', 'Nico', 2200), 'again')
  assert.equal(g.boards.B.ships.filter((s) => s.owner === 'nuevo').length, 1)
})

test('snapshot compacto y sin miras fuera del bombardeo', () => {
  const g = setup(4, 4)
  advance(g, 2000)
  const s = snapshot(g, 2000)
  assert.equal(s.st.A.length, 36)
  assert.deepEqual(s.am, {})
  assert.ok(JSON.stringify(s).length < 4000, `snapshot de ${JSON.stringify(s).length} bytes`)
})

test('simulación: partidas parejas terminan casi siempre con flota hundida y en 3–7 rondas', () => {
  const r = resumir({ a: 4, b: 4, accA: 0.65, accB: 0.65, smart: 0.6 }, 150)
  assert.ok(r.hundidas >= 80, `flota hundida ${r.hundidas}%`)
  assert.ok(r.cortas <= 3, `≤2 rondas ${r.cortas}%`)
  assert.ok(r.p50 >= 4 && r.p50 <= 7, `mediana ${r.p50}`)
  assert.ok(r.ganaA > 35 && r.ganaA < 65, `gana A ${r.ganaA}%`)
})

test('simulación: equipos desiguales siguen siendo razonablemente justos', () => {
  for (const [a, b] of [[3, 4], [2, 4], [1, 4]]) {
    const r = resumir({ a, b, accA: 0.65, accB: 0.65, smart: 0.6 }, 200)
    assert.ok(r.ganaA >= 35 && r.ganaA <= 65, `${a}v${b}: el chico gana ${r.ganaA}%`)
  }
  const fuerte = resumir({ a: 4, b: 4, accA: 0.8, accB: 0.5, smart: 0.6 }, 150)
  assert.ok(fuerte.ganaA >= 65, `saber más debe pesar: ${fuerte.ganaA}%`)
})

test('simulación: la partida cabe en el reloj global desde la colocación', () => {
  for (let s = 1; s <= 30; s++) assert.ok(simulate({ a: 4, b: 4, accA: 0.5, accB: 0.5, smart: 0.3, seed: s }).ms <= CFG.gameSeconds * 1000 + 30000)
})

test('config: la del juego coincide con la del simulador', () => {
  const json = JSON.parse(readFileSync(new URL('../../config/arcade.json', import.meta.url), 'utf8'))
  const { enabled, ...rest } = json.games.batalla
  assert.equal(enabled, true)
  assert.deepEqual(rest, { ...CFG_SIM })
})

// ---------- Contenido ----------

const words = (s: string) => s.trim().split(/\s+/).length

test('preguntas: ≥ 60, ids únicos, 4 opciones distintas y largos cortos', () => {
  assert.ok(PREGUNTAS.length >= 60, `${PREGUNTAS.length} preguntas`)
  assert.equal(new Set(PREGUNTAS.map((p) => p.id)).size, PREGUNTAS.length, 'ids repetidos')
  assert.equal(new Set(PREGUNTAS.map((p) => p.q)).size, PREGUNTAS.length, 'preguntas repetidas')
  for (const p of PREGUNTAS) {
    assert.equal(p.opts.length, 4, p.id)
    assert.equal(new Set(p.opts.map((o) => o.toLowerCase())).size, 4, `${p.id}: opciones repetidas`)
    assert.ok(words(p.q) <= 15, `${p.id}: pregunta de ${words(p.q)} palabras`)
    for (const o of p.opts) assert.ok(words(o) <= 8 && o.length <= 42, `${p.id}: opción larga "${o}"`)
    assert.ok(p.tema, p.id)
  }
})

test('preguntas: cubren varios temas', () => {
  const temas = new Set(PREGUNTAS.map((p) => p.tema))
  for (const t of ['Programación', 'Web', 'Redes', 'Hardware', 'IA', 'Git', 'Seguridad']) assert.ok(temas.has(t), t)
})

test('una partida no repite preguntas', () => {
  const g = createGame(CFG, PREGUNTAS, 7)
  join(g, 'a', 'Ana', 0); join(g, 'b', 'Beto', 0)
  start(g, 0)
  const seenQ = new Set<string>()
  for (let t = 1; g.phase !== 'end' && t < 100; t++) {
    keepAlive(g, t * 1000)
    if (g.phase === 'question') seenQ.add(g.q!.p.id)
    advance(g, t * 1000)
  }
  assert.equal(seenQ.size, CFG.maxRounds)
})

test('textos: equipos y frases cortas', () => {
  assert.notEqual(EQUIPOS.A.nombre, EQUIPOS.B.nombre)
  for (const f of [...FRASES.tocado, ...FRASES.agua, ...FRASES.hundido, ...FRASES.ronda, ...Object.values(FINAL)]) {
    assert.ok(words(f) <= 12, `frase larga: ${f}`)
  }
})
