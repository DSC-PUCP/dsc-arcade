import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calcularReporte, crearEstado, dia, opcionesVisibles, paso, tarjetaActual, type Accion, type Estado } from './engine.ts'
import type { ConfigCatering, Contenido, Tarjeta } from './tipos.ts'
import { REPORTE } from '../../data/catering/reporte.ts'

const CFG: ConfigCatering = {
  gameSeconds: 90, days: 14, secondsPerDecision: [5, 4, 3], decisionSpeedupDays: [8, 12],
  firstDecisionSeconds: 7, feedbackSeconds: 1, interruptSeconds: 4, interruptChance: 0, prizeMinScore: 650,
}

const carta = (id: string, extra: Partial<Tarjeta> = {}): Tarjeta => ({
  id, tipo: 'encuentro', personaje: id, locacion: 'campus', globo: `Hola, soy ${id}`,
  opciones: [
    { texto: 'buena', tipo: 'buena', resultados: [{ texto: 'bien', efectos: { espacio: 30 }, exito: true }] },
    { texto: 'normal', tipo: 'normal', resultados: [{ texto: 'meh', efectos: { difusion: 5 } }] },
    { texto: 'absurda', tipo: 'absurda', resultados: [{ texto: 'jaja', efectos: { aura: 5 }, momento: `Hiciste el ridículo con ${id}.` }] },
  ],
  sinRespuesta: { texto: 'silencio', efectos: { catering: -5 } },
  ...extra,
})

const BASE: Contenido = {
  tarjetas: [carta('a'), carta('b'), carta('c'), carta('d')],
  interrupciones: [],
  notificaciones: [],
  personajes: { a: { id: 'a', nombre: 'Ana', rol: '', emoji: '🙂', color: '#fff', alAbandonar: '¿Hola?' } },
  reporte: REPORTE,
}

const run = (s: Estado, acciones: Accion[], c = BASE, cfg = CFG) => acciones.reduce((x, a) => paso(x, a, c, cfg), s)
const tickN = (s: Estado, seg: number, c = BASE, cfg = CFG) => {
  let x = s
  for (let i = 0; i < Math.round(seg / 0.1); i++) x = paso(x, { type: 'tick', dt: 0.1 }, c, cfg)
  return x
}
const elegirTipo = (s: Estado, tipo: string, c = BASE, cfg = CFG) => paso(s, { type: 'elegir', i: opcionesVisibles(s, c).findIndex((o) => o.tipo === tipo) }, c, cfg)

test('la misma semilla da la misma partida', () => {
  const a = crearEstado(BASE, CFG, 42)
  const b = crearEstado(BASE, CFG, 42)
  assert.deepEqual(a, b)
  for (const v of Object.values(a.stats).slice(0, 7)) assert.ok(v >= 15 && v <= 25)
  assert.equal(a.stats.aura, 0)
  assert.equal(a.fase, 'carta')
  assert.equal(a.carta!.limite, CFG.firstDecisionSeconds, 'la primera tarjeta da más tiempo')
})

test('elegir aplica efectos, muestra feedback y luego entra otra carta', () => {
  let s = crearEstado(BASE, CFG, 1)
  const antes = s.stats.espacio
  const primera = s.carta!.id
  s = tickN(s, 2)
  s = elegirTipo(s, 'buena')
  assert.equal(s.fase, 'feedback')
  assert.equal(s.stats.espacio, antes + 30)
  assert.equal(s.feedback!.efectos.espacio, 30)
  s = tickN(s, 1.1)
  assert.equal(s.fase, 'carta')
  assert.notEqual(s.carta!.id, primera)
  assert.ok(s.usadas.includes(primera))
})

test('responder rápido farmea aura', () => {
  let s = crearEstado(BASE, CFG, 1)
  s = elegirTipo(s, 'normal')
  assert.equal(s.stats.aura, 2)
})

test('si no decides, pasa el tiempo y se aplica la consecuencia', () => {
  let s = crearEstado(BASE, CFG, 3)
  const cat = s.stats.catering
  s = tickN(s, CFG.firstDecisionSeconds + 0.1)
  assert.equal(s.fase, 'feedback')
  assert.equal(s.feedback!.tipo, 'tiempo')
  assert.equal(s.stats.catering, cat - 5)
})

test('el tiempo por decisión baja con los días', () => {
  let s = crearEstado(BASE, CFG, 5)
  s = { ...s, t: 8 * (90 / 14) + 0.1, elecciones: ['normal'] }
  assert.equal(dia(s, CFG), 9)
  s = elegirTipo(s, 'normal')
  s = tickN(s, 1.1)
  assert.equal(s.carta!.limite, 4)
})

test('las cadenas fuerzan la siguiente tarjeta', () => {
  const c: Contenido = {
    ...BASE,
    tarjetas: [
      carta('inicio', { opciones: [{ texto: 'ir', tipo: 'buena', resultados: [{ texto: 'vamos', siguiente: 'secreta', flags: ['fue'] }] }] }),
      carta('secreta', { encadenada: true }),
    ],
  }
  let s = crearEstado(c, CFG, 9)
  assert.equal(s.carta!.id, 'inicio', 'las encadenadas no salen solas')
  s = paso(s, { type: 'elegir', i: 0 }, c, CFG)
  s = tickN(s, 1.1, c)
  assert.equal(s.carta!.id, 'secreta')
  assert.ok(s.flags.includes('fue'))
})

test('las condiciones filtran resultados y opciones', () => {
  const c: Contenido = {
    ...BASE,
    tarjetas: [carta('x', {
      opciones: [
        { texto: 'con plata', tipo: 'buena', si: { min: { sponsors: 90 } }, resultados: [{ texto: 'no debería verse' }] },
        { texto: 'pedir', tipo: 'buena', resultados: [{ texto: 'sí', si: { flags: ['dco_ok'] }, efectos: { permisos: 25 } }, { texto: 'no existe', si: { sinFlags: ['dco_ok'] } }] },
      ],
    })],
  }
  let s = crearEstado(c, CFG, 2)
  assert.equal(opcionesVisibles(s, c).length, 1)
  s = paso(s, { type: 'elegir', i: 0 }, c, CFG)
  assert.equal(s.feedback!.texto, 'no existe')
})

test('perder días adelanta el reloj', () => {
  const c: Contenido = { ...BASE, tarjetas: [carta('x', { opciones: [{ texto: 'pepita', tipo: 'absurda', resultados: [{ texto: 'perdiste un día', dias: 1 }] }] }), carta('y')] }
  let s = crearEstado(c, CFG, 2)
  s = paso(s, { type: 'elegir', i: 0 }, c, CFG)
  assert.equal(dia(s, CFG), 2)
})

test('las llamadas empiezan muteadas', () => {
  const c: Contenido = { ...BASE, tarjetas: [carta('zoom', { tipo: 'llamada' }), carta('y')] }
  let s = crearEstado(c, CFG, 2)
  s = paso(s, { type: 'elegir', i: 0 }, c, CFG)
  assert.equal(s.fase, 'carta')
  assert.match(s.aviso!.texto, /muteado/)
  s = paso(s, { type: 'elegir', i: 0 }, c, CFG)
  assert.equal(s.fase, 'feedback')
})

const conInterrupcion: Contenido = {
  ...BASE,
  tarjetas: [
    ...BASE.tarjetas,
    carta('ruteo', { tipo: 'ruteo', encadenada: true, personaje: undefined, opciones: [{ texto: 'Rodado', tipo: 'buena', resultados: [{ texto: 'RESERVADO', efectos: { espacio: 30 }, anim: 'sello' }] }] }),
  ],
  interrupciones: [{
    id: 'cancelo', titulo: 'DOES canceló', ruteo: 'ruteo', plazoDias: 2,
    alAparecer: { texto: 'Perdiste la reserva', efectos: { espacio: -10 } },
    alVencer: { texto: 'El aula ahora es un pasillo', efectos: { espacio: -20 } },
  }],
}
const CFG_INT = { ...CFG, interruptChance: 1 }

function hastaInterrupcion() {
  let s = crearEstado(conInterrupcion, CFG_INT, 11)
  // dos decisiones para habilitar interrupciones
  for (let i = 0; i < 2; i++) {
    s = elegirTipo(s, 'normal', conInterrupcion, CFG_INT)
    s = tickN(s, 1.1, conInterrupcion, CFG_INT)
  }
  assert.ok(s.programada, 'debería haber una interrupción programada')
  s = tickN(s, s.programada!.en + 0.1, conInterrupcion, CFG_INT)
  assert.equal(s.fase, 'interrupcion')
  return s
}

test('atender una interrupción abandona al personaje y lleva al ruteo', () => {
  let s = hastaInterrupcion()
  const quien = s.carta!.id
  s = paso(s, { type: 'atender' }, conInterrupcion, CFG_INT)
  assert.equal(s.abandonos, 1)
  assert.equal(s.rel[quien], -1)
  assert.equal(s.feedback!.tipo, 'abandono')
  s = tickN(s, 1, conInterrupcion, CFG_INT)
  assert.equal(s.carta!.id, 'ruteo')
  const r = calcularReporte(s, conInterrupcion, CFG_INT)
  assert.match(r.momento, /hablando solo/)
})

test('quedarse deja la emergencia abierta y se vence', () => {
  let s = hastaInterrupcion()
  s = paso(s, { type: 'quedarse' }, conInterrupcion, CFG_INT)
  assert.equal(s.fase, 'carta')
  assert.equal(s.emergencias.length, 1)
  const esp = s.stats.espacio
  s = tickN(s, 3 * (90 / 14) + 0.5, conInterrupcion, CFG_INT)
  assert.equal(s.emergencias.length, 0)
  assert.ok(s.stats.espacio < esp, 'el castigo se aplicó')
  assert.ok(s.bitacora.some((e) => e.tipo === 'vencida'))
})

test('el juego termina a los 90 s y el reporte sale coherente', () => {
  let s = crearEstado(BASE, CFG, 21)
  s = tickN(s, 91)
  assert.equal(s.fase, 'fin')
  const r = calcularReporte(s, BASE, CFG)
  assert.equal(r.pilares.length, 7)
  assert.ok(r.puntaje >= 0 && r.puntaje <= 1300)
  assert.ok(r.titular.length > 0)
  assert.equal(r.premio, r.puntaje >= 650)
})

test('sin espacio el evento es en el pasillo (×0,8)', () => {
  const s = crearEstado(BASE, CFG, 4)
  const malo: Estado = { ...s, fase: 'fin', stats: { espacio: 5, catering: 50, sponsors: 50, premio: 50, difusion: 50, jurados: 50, permisos: 50, aura: 0 } }
  const bueno: Estado = { ...malo, stats: { ...malo.stats, espacio: 25 } }
  const rm = calcularReporte(malo, BASE, CFG)
  const rb = calcularReporte(bueno, BASE, CFG)
  assert.ok(rm.desglose.pasillo)
  assert.equal(rm.lugar, 'El pasillo')
  assert.ok(rm.puntaje < rb.puntaje * 0.85)
})

test('sponsor sin permisos: pitch por la reja (−50)', () => {
  const s = crearEstado(BASE, CFG, 4)
  const r = calcularReporte({ ...s, stats: { espacio: 60, catering: 50, sponsors: 80, premio: 50, difusion: 50, jurados: 50, permisos: 10, aura: 0 } }, BASE, CFG)
  assert.ok(r.desglose.reja)
  assert.match(r.titular, /REJA/)
})

test('notificaciones clicables dan puntos', () => {
  const c: Contenido = { ...BASE, notificaciones: [{ id: 'mentor', texto: 'Un mentor respondió tu DM 👀', clic: { texto: '¡Mentor confirmado!', efectos: { jurados: 5 } } }] }
  let s = crearEstado(c, CFG, 8)
  s = tickN(s, 3.2, c)
  assert.equal(s.notifs.length, 1)
  const j = s.stats.jurados
  s = run(s, [{ type: 'clicNotif', uid: s.notifs[0].uid }], c)
  assert.equal(s.stats.jurados, j + 5)
  assert.equal(s.notifs.length, 0)
})

test('tarjetaActual y paso no mutan el estado anterior', () => {
  const s = crearEstado(BASE, CFG, 7)
  const copia = structuredClone(s)
  paso(s, { type: 'elegir', i: 0 }, BASE, CFG)
  assert.deepEqual(s, copia)
  assert.ok(tarjetaActual(s, BASE))
})
