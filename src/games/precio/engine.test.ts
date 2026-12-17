import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  crearEstado, elegirProductos, limpiarNombre, nivel, nombreUnico, paso, premio, puntuar, ranking, soles, todosApostaron, validarMonto, vista,
  type Accion, type ConfigPrecio, type Estado,
} from './engine.ts'
import { carriles, escala } from './escala.ts'
import { PRODUCTOS, type Producto } from '../../data/precio/productos.ts'
import { TUTORIAL } from '../../data/precio/textos.ts'

const CFG: ConfigPrecio = {
  rounds: 5, secondsPerBid: 20, maxPlayers: 10, maxBid: 99999, exactPct: 2, winnerBonus: 25, exactBonus: 50, prizeMinAvgSolo: 90, trapChance: 0.6,
}

const prod = (id: string, precio: number, extra: Partial<Producto> = {}): Producto => ({
  id, nombre: id, emoji: '📦', specs: ['a', 'b'], precio, dato: 'dato', fuente: 'test', fecha: '2026-12', ...extra,
})

const correr = (acciones: Accion[], e: Estado = crearEstado()) => acciones.reduce((s, a) => paso(s, a, CFG), e)

function rng(seed = 1) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ------------------------------------------------------------ puntaje

test('puntaje: proporcional sin pasarse, 0 si te pasas, bono al más cercano', () => {
  const r = puntuar(1000, { a: 500, b: 900, c: 1200 }, ['a', 'b', 'c'], CFG)
  const f = Object.fromEntries(r.filas.map((x) => [x.id, x]))
  assert.equal(f.a.base, 50)
  assert.equal(f.a.puntos, 50)
  assert.equal(f.b.base, 90)
  assert.equal(f.b.ganador, true)
  assert.equal(f.b.puntos, 90 + CFG.winnerBonus)
  assert.equal(f.c.pasado, true)
  assert.equal(f.c.puntos, 0)
  assert.deepEqual(r.ganadores, ['b'])
  assert.equal(r.todosPasados, false)
  assert.deepEqual(r.filas.map((x) => x.id), ['a', 'b', 'c'], 'ordenadas de menor a mayor')
})

test('puntaje: ¡PRECIO JUSTO! a ≤2 % sin pasarse suma bono extra', () => {
  const r = puntuar(1000, { a: 980, b: 979 }, ['a', 'b'], CFG)
  const a = r.filas.find((x) => x.id === 'a')!
  const b = r.filas.find((x) => x.id === 'b')!
  assert.equal(a.exacto, true)
  assert.equal(a.puntos, 98 + CFG.winnerBonus + CFG.exactBonus)
  assert.equal(b.exacto, false, '2.1 % ya no cuenta')
  const justo = puntuar(1000, { a: 1000 }, ['a'], CFG).filas[0]
  assert.equal(justo.puntos, 100 + CFG.winnerBonus + CFG.exactBonus)
  assert.equal(justo.pasado, false, 'apostar el precio exacto no es pasarse')
})

test('puntaje: si todos se pasan nadie gana la ronda', () => {
  const r = puntuar(100, { a: 150, b: 101 }, ['a', 'b'], CFG)
  assert.equal(r.todosPasados, true)
  assert.deepEqual(r.ganadores, [])
  assert.ok(r.filas.every((f) => f.puntos === 0))
})

test('puntaje: empate exacto de apuestas → ganan ambos', () => {
  const r = puntuar(500, { a: 400, b: 400, c: 300 }, ['a', 'b', 'c'], CFG)
  assert.deepEqual([...r.ganadores].sort(), ['a', 'b'])
  assert.equal(r.filas.find((f) => f.id === 'c')!.ganador, false)
})

test('puntaje: quien no apuesta saca 0 y va al final; nadie apostó', () => {
  const r = puntuar(100, { a: 50 }, ['z', 'a'], CFG)
  assert.equal(r.filas[1].id, 'z')
  assert.equal(r.filas[1].monto, null)
  assert.equal(r.filas[1].puntos, 0)
  const vacia = puntuar(100, {}, ['a', 'b'], CFG)
  assert.equal(vacia.nadieAposto, true)
  assert.equal(vacia.todosPasados, false)
})

test('puntaje: producto trampa de S/ 0', () => {
  const r = puntuar(0, { a: 0, b: 5 }, ['a', 'b'], CFG)
  const a = r.filas.find((f) => f.id === 'a')!
  assert.equal(a.exacto, true)
  assert.equal(a.puntos, 100 + CFG.winnerBonus + CFG.exactBonus)
  assert.equal(r.filas.find((f) => f.id === 'b')!.pasado, true)
})

// ------------------------------------------------------------ validación

test('validación de montos y nombres', () => {
  assert.equal(validarMonto(12.34, 99999), 12.3)
  assert.equal(validarMonto('150', 99999), 150)
  assert.equal(validarMonto(-1, 99999), null)
  assert.equal(validarMonto(100000, 99999), null)
  assert.equal(validarMonto(NaN, 99999), null)
  assert.equal(validarMonto(Infinity, 99999), null)
  assert.equal(validarMonto('abc', 99999), null)
  assert.equal(validarMonto('', 99999), null)
  assert.equal(validarMonto(null, 99999), null)
  assert.equal(validarMonto({}, 99999), null)
  assert.equal(limpiarNombre('  Ana   María  '), 'Ana María')
  assert.equal(limpiarNombre('UnNombreLarguísimo'), 'UnNombreLarg')
  assert.equal(limpiarNombre('🦊🦊🦊🦊🦊🦊🦊🦊🦊🦊🦊🦊🦊🦊'), '🦊'.repeat(12))
  assert.equal(limpiarNombre('<b>x</b>'), 'bx/b')
  assert.equal(limpiarNombre('   '), null)
  assert.equal(limpiarNombre(42), null)
  assert.equal(nombreUnico('Ana', ['ana', 'Ana 2']), 'Ana 3')
  assert.equal(nombreUnico('Doceletrasss', ['Doceletrasss']).length, 12)
})

// ------------------------------------------------------------ flujo

const P = [prod('p1', 100), prod('p2', 1000), prod('p3', 10)]

test('flujo completo: lobby → apuestas → revelación → final', () => {
  let e = correr([
    { t: 'unirse', id: 'a', nombre: 'Ana' },
    { t: 'unirse', id: 'b', nombre: 'Beto' },
    { t: 'empezar', productos: P, ahora: 0 },
  ])
  assert.equal(e.fase, 'apuesta')
  assert.equal(e.cierre, CFG.secondsPerBid * 1000)
  e = correr([
    { t: 'apostar', id: 'a', ronda: 0, monto: 90 },
    { t: 'apostar', id: 'b', ronda: 0, monto: 120 },
  ], e)
  assert.equal(todosApostaron(e), true)
  e = paso(e, { t: 'cerrar' }, CFG)
  assert.equal(e.fase, 'revelacion')
  assert.equal(e.jugadores.find((j) => j.id === 'a')!.puntos, 90 + 25)
  assert.equal(e.jugadores.find((j) => j.id === 'b')!.puntos, 0)
  e = paso(e, { t: 'siguiente', ahora: 50_000 }, CFG)
  assert.equal(e.fase, 'apuesta')
  assert.equal(e.ronda, 1)
  assert.deepEqual(e.apuestas, {})
  assert.equal(e.cierre, 50_000 + CFG.secondsPerBid * 1000)
  // el tiempo se acaba sin apuestas
  e = paso(e, { t: 'tick', ahora: 50_000 + 19_999 }, CFG)
  assert.equal(e.fase, 'apuesta')
  e = paso(e, { t: 'tick', ahora: 50_000 + 20_000 }, CFG)
  assert.equal(e.fase, 'revelacion')
  assert.equal(e.resultado!.nadieAposto, true)
  e = correr([{ t: 'siguiente', ahora: 0 }, { t: 'cerrar' }, { t: 'siguiente', ahora: 0 }], e)
  assert.equal(e.fase, 'final')
  assert.equal(e.historial.length, 3)
  e = paso(e, { t: 'reiniciar' }, CFG)
  assert.equal(e.fase, 'lobby')
  assert.equal(e.jugadores.length, 2, 'conserva a los jugadores')
  assert.ok(e.jugadores.every((j) => j.puntos === 0))
})

test('el host ignora mensajes de fases que no tocan', () => {
  const lobby = correr([{ t: 'unirse', id: 'a', nombre: 'Ana' }])
  assert.equal(paso(lobby, { t: 'apostar', id: 'a', ronda: 0, monto: 10 }, CFG), lobby, 'apuesta en lobby')
  assert.equal(paso(lobby, { t: 'cerrar' }, CFG), lobby)
  assert.equal(paso(lobby, { t: 'siguiente', ahora: 0 }, CFG), lobby)
  assert.equal(paso(crearEstado(), { t: 'empezar', productos: P, ahora: 0 }, CFG).fase, 'lobby', 'sin jugadores no empieza')
  const juego = paso(lobby, { t: 'empezar', productos: P, ahora: 0 }, CFG)
  assert.equal(paso(juego, { t: 'empezar', productos: P, ahora: 0 }, CFG), juego, 'empezar dos veces')
  assert.equal(paso(juego, { t: 'apostar', id: 'a', ronda: 1, monto: 10 }, CFG), juego, 'ronda equivocada')
  assert.equal(paso(juego, { t: 'apostar', id: 'x', ronda: 0, monto: 10 }, CFG), juego, 'desconocido')
  assert.equal(paso(juego, { t: 'apostar', id: 'a', ronda: 0, monto: -3 }, CFG), juego, 'monto inválido')
  assert.equal(paso(juego, { t: 'apostar', id: 'a', ronda: 0, monto: 'mucho' }, CFG), juego)
  const rev = paso(paso(juego, { t: 'apostar', id: 'a', ronda: 0, monto: 10 }, CFG), { t: 'cerrar' }, CFG)
  assert.equal(paso(rev, { t: 'apostar', id: 'a', ronda: 0, monto: 99 }, CFG), rev, 'apuesta tardía')
  assert.equal(paso(rev, { t: 'tick', ahora: 1e12 }, CFG), rev)
})

test('se puede cambiar la apuesta mientras está abierta', () => {
  const e = correr([
    { t: 'unirse', id: 'a', nombre: 'Ana' },
    { t: 'empezar', productos: P, ahora: 0 },
    { t: 'apostar', id: 'a', ronda: 0, monto: 10 },
    { t: 'apostar', id: 'a', ronda: 0, monto: 95 },
  ])
  assert.equal(e.apuestas.a, 95)
})

test('unirse: idempotente, nombres únicos, avatar libre, sala llena, expulsados', () => {
  let e = correr([
    { t: 'unirse', id: 'a', nombre: 'Ana' },
    { t: 'unirse', id: 'a', nombre: 'Otra' },
    { t: 'unirse', id: 'b', nombre: 'ana' },
    { t: 'unirse', id: 'c', nombre: '   ' },
  ])
  assert.deepEqual(e.jugadores.map((j) => j.nombre), ['Ana', 'ana 2'])
  e = paso(e, { t: 'expulsar', id: 'a' }, CFG)
  assert.deepEqual(e.jugadores.map((j) => j.id), ['b'])
  assert.equal(paso(e, { t: 'unirse', id: 'a', nombre: 'Ana' }, CFG), e, 'expulsado no vuelve')
  e = paso(e, { t: 'unirse', id: 'd', nombre: 'Dani' }, CFG)
  assert.equal(e.jugadores.find((j) => j.id === 'd')!.avatar, 0, 'reusa el avatar libre')
  for (let i = 0; i < 20; i++) e = paso(e, { t: 'unirse', id: `x${i}`, nombre: `X${i}` }, CFG)
  assert.equal(e.jugadores.length, CFG.maxPlayers)
  assert.equal(new Set(e.jugadores.map((j) => j.avatar)).size, CFG.maxPlayers)
  assert.equal(vista(e, CFG, { ahora: 0, revelado: false }).lleno, true)
})

test('expulsar a mitad de ronda borra su apuesta', () => {
  const e = correr([
    { t: 'unirse', id: 'a', nombre: 'Ana' },
    { t: 'unirse', id: 'b', nombre: 'Beto' },
    { t: 'empezar', productos: P, ahora: 0 },
    { t: 'apostar', id: 'b', ronda: 0, monto: 50 },
    { t: 'expulsar', id: 'b' },
  ])
  assert.deepEqual(e.apuestas, {})
  assert.equal(todosApostaron(e), false)
})

test('jugador que entra tarde: 0 puntos, puede apostar en la ronda en curso, promedio por rondas jugadas', () => {
  let e = correr([
    { t: 'unirse', id: 'a', nombre: 'Ana' },
    { t: 'empezar', productos: P, ahora: 0 },
    { t: 'apostar', id: 'a', ronda: 0, monto: 100 },
    { t: 'cerrar' },
    { t: 'siguiente', ahora: 0 },
    { t: 'unirse', id: 'z', nombre: 'Zoe' },
  ])
  const z = e.jugadores.find((j) => j.id === 'z')!
  assert.equal(z.puntos, 0)
  assert.equal(z.desdeRonda, 1)
  e = correr([{ t: 'apostar', id: 'z', ronda: 1, monto: 1000 }, { t: 'cerrar' }], e)
  assert.equal(e.jugadores.find((j) => j.id === 'z')!.puntos, 100 + 25 + 50)
  // entrar durante la revelación también vale; en la final no
  e = paso(e, { t: 'unirse', id: 'y', nombre: 'Yaco' }, CFG)
  assert.equal(e.jugadores.length, 3)
  e = correr([{ t: 'siguiente', ahora: 0 }, { t: 'cerrar' }, { t: 'siguiente', ahora: 0 }], e)
  assert.equal(e.fase, 'final')
  assert.equal(paso(e, { t: 'unirse', id: 'w', nombre: 'Wal' }, CFG), e)
})

test('todosApostaron ignora a los desconectados, pero no cierra si no hay nadie despierto', () => {
  const e = correr([
    { t: 'unirse', id: 'a', nombre: 'Ana' },
    { t: 'unirse', id: 'b', nombre: 'Beto' },
    { t: 'empezar', productos: P, ahora: 0 },
    { t: 'apostar', id: 'a', ronda: 0, monto: 50 },
  ])
  assert.equal(todosApostaron(e), false)
  assert.equal(todosApostaron(e, (id) => id === 'a'), true)
  assert.equal(todosApostaron(e, () => false), false)
})

// ------------------------------------------------------------ ranking y premio

test('ranking: desempate por rondas ganadas y precios justos; empate total comparte puesto', () => {
  const j = (id: string, puntos: number) => ({ id, nombre: id, avatar: 0, puntos, desdeRonda: 0 })
  const r = (ganadores: string[], exactos: string[] = []) => ({
    ronda: 0, productoId: '', precio: 1, ganadores, todosPasados: false, nadieAposto: false,
    filas: exactos.map((id) => ({ id, monto: 1, base: 100, bonus: 0, puntos: 0, pasado: false, ganador: false, exacto: true })),
  })
  const rk = ranking({ jugadores: [j('a', 100), j('b', 100), j('c', 200), j('d', 100)], historial: [r(['b']), r(['d'], ['d'])] })
  assert.deepEqual(rk.map((p) => [p.jugador.id, p.puesto]), [['c', 1], ['d', 2], ['b', 3], ['a', 4]])
  const empate = ranking({ jugadores: [j('a', 50), j('b', 50), j('c', 10)], historial: [] })
  assert.deepEqual(empate.map((p) => p.puesto), [1, 1, 3])
})

test('premio: el ganador gira; empate total → giran ambos; con 0 puntos nadie', () => {
  let e = correr([
    { t: 'unirse', id: 'a', nombre: 'Ana' },
    { t: 'unirse', id: 'b', nombre: 'Beto' },
    { t: 'empezar', productos: [P[0]], ahora: 0 },
    { t: 'apostar', id: 'a', ronda: 0, monto: 60 },
    { t: 'apostar', id: 'b', ronda: 0, monto: 80 },
    { t: 'cerrar' },
    { t: 'siguiente', ahora: 0 },
  ])
  let pr = premio(e, CFG)
  assert.equal(pr.gira, true)
  assert.deepEqual(pr.ganadores.map((x) => x.id), ['b'])
  assert.deepEqual(vista(e, CFG, { ahora: 0, revelado: false }).premio, ['b'])

  e = correr([
    { t: 'unirse', id: 'a', nombre: 'Ana' },
    { t: 'unirse', id: 'b', nombre: 'Beto' },
    { t: 'empezar', productos: [P[0]], ahora: 0 },
    { t: 'apostar', id: 'a', ronda: 0, monto: 70 },
    { t: 'apostar', id: 'b', ronda: 0, monto: 70 },
    { t: 'cerrar' },
    { t: 'siguiente', ahora: 0 },
  ])
  assert.deepEqual(premio(e, CFG).ganadores.map((x) => x.id).sort(), ['a', 'b'])

  e = correr([
    { t: 'unirse', id: 'a', nombre: 'Ana' },
    { t: 'unirse', id: 'b', nombre: 'Beto' },
    { t: 'empezar', productos: [P[0]], ahora: 0 },
    { t: 'apostar', id: 'a', ronda: 0, monto: 170 },
    { t: 'cerrar' },
    { t: 'siguiente', ahora: 0 },
  ])
  pr = premio(e, CFG)
  assert.equal(pr.gira, false)
  assert.equal(pr.motivo, 'sin-puntos')
})

test('premio con un solo jugador: depende del promedio', () => {
  const jugar = (montos: number[]) => {
    let e = correr([{ t: 'unirse', id: 'a', nombre: 'Ana' }, { t: 'empezar', productos: montos.map((_, i) => prod(`p${i}`, 100)), ahora: 0 }])
    montos.forEach((m, i) => {
      e = correr([{ t: 'apostar', id: 'a', ronda: i, monto: m }, { t: 'cerrar' }, { t: 'siguiente', ahora: 0 }], e)
    })
    return premio(e, CFG)
  }
  assert.equal(jugar([70, 70, 70]).gira, true, '70+25 = 95 ≥ 90')
  assert.equal(jugar([60, 60, 60]).motivo, 'solo-bajo', '60+25 = 85 < 90')
  assert.equal(jugar([60, 60, 60]).ganadores.length, 1)
})

// ------------------------------------------------------------ vista (secreto)

test('vista: nunca revela montos durante la apuesta ni el resultado antes del veredicto', () => {
  let e = correr([
    { t: 'unirse', id: 'a', nombre: 'Ana' },
    { t: 'unirse', id: 'b', nombre: 'Beto' },
    { t: 'empezar', productos: P, ahora: 1000 },
    { t: 'apostar', id: 'a', ronda: 0, monto: 77 },
  ])
  const v1 = vista(e, CFG, { ahora: 6000, revelado: false })
  assert.equal(v1.msLeft, 15_000)
  assert.equal(JSON.stringify(v1).includes('77'), false, 'el monto no viaja')
  assert.equal(v1.jugadores.find((j) => j.id === 'a')!.apostado, true)
  assert.equal(v1.jugadores.find((j) => j.id === 'b')!.apostado, false)
  assert.equal(JSON.stringify(v1).includes(String(P[0].precio * 1000)), false)

  e = paso(e, { t: 'cerrar' }, CFG)
  const oculto = vista(e, CFG, { ahora: 0, revelado: false })
  assert.equal(oculto.resultado, null)
  assert.equal(oculto.jugadores.find((j) => j.id === 'a')!.puntos, 0, 'puntos de la ronda aún ocultos')
  const visto = vista(e, CFG, { ahora: 0, revelado: true })
  assert.equal(visto.resultado!.precio, 100)
  assert.equal(visto.resultado!.dato, 'dato')
  assert.equal(visto.jugadores.find((j) => j.id === 'a')!.puntos, 77 + 25)
  assert.equal(visto.jugadores.find((j) => j.id === 'a')!.puesto, 1)
})

// ------------------------------------------------------------ selección

test('elegirProductos: sin repetidos, mezcla rangos, máximo una trampa y nunca primero', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const r = rng(seed)
    const sel = elegirProductos(PRODUCTOS, 5, r, 0.6)
    assert.equal(sel.length, 5)
    assert.equal(new Set(sel.map((p) => p.id)).size, 5)
    assert.ok(sel.filter((p) => p.trampa).length <= 1)
    assert.ok(!sel[0].trampa)
    const niveles = sel.filter((p) => !p.trampa).map((p) => nivel(p.precio))
    assert.ok(new Set(niveles).size >= 3, `seed ${seed}: pocos rangos ${niveles}`)
    for (let i = 1; i < sel.length; i++) {
      if (!sel[i].trampa && !sel[i - 1].trampa) assert.notEqual(nivel(sel[i].precio), nivel(sel[i - 1].precio), `seed ${seed}: rango repetido seguido`)
    }
  }
  const conTrampa = Array.from({ length: 300 }, (_, s) => elegirProductos(PRODUCTOS, 5, rng(s + 1), 0.6).some((p) => p.trampa)).filter(Boolean).length
  assert.ok(conTrampa > 120 && conTrampa < 240, `trampas: ${conTrampa}/300`)
  assert.equal(elegirProductos(PRODUCTOS, 5, rng(3), 0).some((p) => p.trampa), false)
})

test('elegirProductos: evita los recientes si puede y aguanta listas cortas', () => {
  const primera = elegirProductos(PRODUCTOS, 5, rng(7))
  const segunda = elegirProductos(PRODUCTOS, 5, rng(8), 0, primera.map((p) => p.id))
  assert.equal(segunda.some((p) => primera.includes(p)), false)
  const corta = [prod('x', 10), prod('y', 20)]
  assert.deepEqual(elegirProductos(corta, 5, rng(1)).map((p) => p.id).sort(), ['x', 'y'])
})

// ------------------------------------------------------------ recta

test('recta: log con montos muy separados, lineal si están cerca; todo dentro de 0..1', () => {
  const log = escala([15, 6000, 120])
  assert.equal(log.tipo, 'log')
  for (const v of [15, 120, 6000]) assert.ok(log.pos(v) > 0 && log.pos(v) < 1)
  assert.ok(log.pos(15) < log.pos(120) && log.pos(120) < log.pos(6000))
  assert.ok(log.pos(120) > 0.3, 'el medio no se aplasta contra el borde')
  const lin = escala([900, 1000, 1199])
  assert.equal(lin.tipo, 'lin')
  assert.ok(lin.marcas.length >= 3)
  for (const v of [900, 1199]) assert.ok(lin.pos(v) > 0 && lin.pos(v) < 1)
  const uno = escala([500])
  assert.ok(Math.abs(uno.pos(500) - 0.5) < 0.01, 'un solo valor queda al centro')
  const cero = escala([0, 0])
  assert.ok(cero.pos(0) > 0 && cero.pos(0) < 1)
  assert.ok(escala([0, 0, 1, 1]).marcas.every((m) => Number.isInteger(m)), 'sin marcas de centavos (trampa de S/ 0)')
  const conCero = escala([0, 5, 2500])
  for (const v of [0, 5, 2500]) assert.ok(conCero.pos(v) >= 0 && conCero.pos(v) <= 1)
})

test('carriles: fichas cercanas se apilan, lejanas comparten carril', () => {
  assert.deepEqual(carriles([0.1, 0.12, 0.14, 0.6], 0.1), [0, 1, 2, 0])
  assert.deepEqual(carriles([0.1, 0.11, 0.12, 0.13, 0.14], 0.1, 3).length, 5)
  assert.ok(carriles([0.1, 0.11, 0.12, 0.13], 0.1, 3).every((c) => c < 3))
})

test('soles: formato legible', () => {
  assert.equal(soles(6000), 'S/\u00a06\u00a0000')
  assert.equal(soles(20.9), 'S/\u00a020.9')
  assert.equal(soles(0), 'S/\u00a00')
  assert.equal(soles(99999), 'S/\u00a099\u00a0999')
})

// ------------------------------------------------------------ contenido

const palabras = (s: string) => s.trim().split(/\s+/).length

test('contenido: ≥30 productos, ids únicos, precios válidos, textos dentro de límites', () => {
  assert.ok(PRODUCTOS.length >= 30)
  assert.equal(new Set(PRODUCTOS.map((p) => p.id)).size, PRODUCTOS.length)
  const trampas = PRODUCTOS.filter((p) => p.trampa)
  assert.ok(trampas.length >= 3 && trampas.length <= 5)
  for (const p of PRODUCTOS) {
    assert.match(p.id, /^[a-z0-9-]+$/, p.id)
    assert.ok(p.precio >= 0 && p.precio <= CFG.maxBid, `${p.id}: precio`)
    if (!p.trampa) assert.ok(p.precio > 0, `${p.id}: solo las trampas pueden costar 0`)
    assert.ok(Math.round(p.precio * 10) === p.precio * 10, `${p.id}: máximo un decimal`)
    assert.ok(p.nombre.length <= 34, `${p.id}: nombre largo`)
    assert.ok(p.specs.length >= 2 && p.specs.length <= 3, `${p.id}: 2–3 specs`)
    for (const s of p.specs) assert.ok(palabras(s) <= 5, `${p.id}: spec larga "${s}"`)
    assert.ok(palabras(p.dato) <= 12, `${p.id}: dato de ${palabras(p.dato)} palabras`)
    assert.ok(p.emoji.length > 0 && p.fuente && /^\d{4}-\d{2}$/.test(p.fecha), `${p.id}: emoji/fuente/fecha`)
  }
  for (const nv of ['bajo', 'medio', 'alto', 'top'] as const) {
    assert.ok(PRODUCTOS.filter((p) => !p.trampa && nivel(p.precio) === nv).length >= 5, `pocos productos ${nv}`)
  }
  const precios = PRODUCTOS.map((p) => p.precio)
  assert.ok(Math.min(...precios.filter((x) => x > 0)) <= 15 && Math.max(...precios) >= 6000, 'rango amplio')
})

test('contenido: tutorial del lobby de máximo 3 líneas cortas', () => {
  assert.ok(TUTORIAL.length >= 1 && TUTORIAL.length <= 3)
  for (const l of TUTORIAL) {
    assert.ok(l.emoji.length > 0, 'cada línea lleva emoji')
    assert.ok(palabras(l.texto) <= 10 && l.texto.length <= 52, `línea de tutorial larga: "${l.texto}"`)
  }
})
