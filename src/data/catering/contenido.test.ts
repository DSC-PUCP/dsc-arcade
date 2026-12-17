import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { CONTENIDO } from './index.ts'
import { LOCACIONES } from './locaciones.ts'
import { crearEstado, opcionesVisibles, paso, type Estado } from '../../games/catering/engine.ts'
import type { ConfigCatering, Resultado } from '../../games/catering/tipos.ts'
import { CFG_SIM, simular } from '../../games/catering/simulador.ts'
import { ELENCO, TEXTOS_TUTORIAL } from './tutorial.ts'

const CFG: ConfigCatering = {
  gameSeconds: 120, days: 14, secondsPerDecision: [5, 4, 3], decisionSpeedupDays: [8, 12],
  firstDecisionSeconds: 7, feedbackSeconds: 1.1, interruptSeconds: 4, interruptChance: 0.35, prizeMinScore: 720,
}
const ids = new Set(CONTENIDO.tarjetas.map((t) => t.id))
const palabras = (s: string) => s.trim().split(/\s+/).length

function* resultados() {
  for (const t of CONTENIDO.tarjetas) {
    for (const o of t.opciones) for (const r of o.resultados) yield { donde: `${t.id} › ${o.texto}`, r }
    for (const r of [t.sinRespuesta].flat()) yield { donde: `${t.id} › sin respuesta`, r }
  }
  for (const i of CONTENIDO.interrupciones) {
    if (i.alAparecer) yield { donde: `${i.id} › al aparecer`, r: i.alAparecer }
    yield { donde: `${i.id} › al vencer`, r: i.alVencer }
  }
  for (const n of CONTENIDO.notificaciones) if (n.clic) yield { donde: `notif ${n.id}`, r: n.clic as Resultado }
}

test('ids únicos y referencias válidas', () => {
  assert.equal(ids.size, CONTENIDO.tarjetas.length, 'hay ids de tarjeta repetidos')
  for (const t of CONTENIDO.tarjetas) {
    if (t.personaje) assert.ok(CONTENIDO.personajes[t.personaje], `${t.id}: personaje ${t.personaje} no existe`)
    assert.ok(LOCACIONES[t.locacion], `${t.id}: locación ${t.locacion} no existe`)
    assert.ok(t.opciones.length >= 1 && t.opciones.length <= 3 || t.burbujas, `${t.id}: entre 1 y 3 opciones`)
  }
  for (const { donde, r } of resultados()) if (r.siguiente) assert.ok(ids.has(r.siguiente), `${donde}: siguiente ${r.siguiente} no existe`)
  for (const i of CONTENIDO.interrupciones) assert.ok(ids.has(i.ruteo), `${i.id}: ruteo ${i.ruteo} no existe`)
})

test('textos cortos (spec §9): globo ≤ 15, opción ≤ 8, resultado ≤ 12 palabras', () => {
  const malos: string[] = []
  for (const t of CONTENIDO.tarjetas) {
    for (const g of [t.globo, t.globoEnojado, ...(t.burbujas ?? [])]) if (g && palabras(g) > 15) malos.push(`globo ${t.id}: ${g}`)
    for (const o of t.opciones) if (palabras(o.texto) > 8) malos.push(`opción ${t.id}: ${o.texto}`)
  }
  for (const { donde, r } of resultados()) if (palabras(r.texto) > 12) malos.push(`resultado ${donde}: ${r.texto}`)
  assert.deepEqual(malos, [])
})

// Huellas (sha256, 16 caracteres) de los nombres reales que NO deben aparecer: así el repo no los guarda en texto plano.
const PROHIBIDOS = new Set(['bdc1e182d3b5e3b3', '1ac750d055e9f0b0', 'c83257dfc57c67a6', '907b247fec85d7ed', '640f579e9e693538', 'ab8b4d793286dad8', '810c4dc129e30e97', 'e393eae1badce3ad', '495ea74a8ec7e2b6', 'e801c6de9763e76e', '5659b1870fa06bf7', '3c6efb268bde2923', '7507462c842221b8', 'fe2fccce197e23f2'])

test('sin nombres reales (spec §7.0)', () => {
  const todo = JSON.stringify({ CONTENIDO, TEXTOS_TUTORIAL }, (_k, v) => (typeof v === 'function' ? String(v) : v)).toLowerCase()
  const hallados = [...new Set(todo.match(/[a-záéíóúñ]+/g) ?? [])].filter((w) => PROHIBIDOS.has(createHash('sha256').update(w).digest('hex').slice(0, 16)))
  assert.deepEqual(hallados, [])
})

test('tutorial: frases cortas y personajes que existen', () => {
  const largas = TEXTOS_TUTORIAL.filter((t) => palabras(t) > 15)
  assert.deepEqual(largas, [])
  for (const g of ELENCO.grupos) for (const id of g.ids) assert.ok(CONTENIDO.personajes[id], `tutorial: personaje ${id} no existe`)
})

test('el simulador usa la misma config que arcade.json', () => {
  const { enabled: _enabled, ...cfg } = JSON.parse(readFileSync(new URL('../../config/arcade.json', import.meta.url), 'utf8')).games.catering
  assert.deepEqual(cfg, CFG_SIM)
})

test('cadena de la transcripción: DOES cancela → ruteo → Rodado reserva', () => {
  const cfg = { ...CFG, interruptChance: 1 }
  let s: Estado = crearEstado(CONTENIDO, cfg, 123)
  // Forzamos la escena: reservaste con DOES y estás en una llamada.
  s = { ...s, flags: ['espacio_does'], elecciones: ['normal', 'normal'], carta: null, cola: ['zoom_brayan'], fase: 'feedback', feedback: { texto: '', efectos: {}, tipo: 'normal', restante: 0.05 } }
  s = paso(s, { type: 'tick', dt: 0.1 }, CONTENIDO, cfg)
  assert.equal(s.carta?.id, 'zoom_brayan')
  // Solo puede programarse la de DOES o la del afiche; repetimos semillas hasta que caiga la de DOES.
  let intento = 0
  while (s.programada?.id !== 'does_cancelo' && intento < 50) {
    s = { ...s, semilla: 1000 + intento++, cola: ['zoom_brayan'], carta: null, fase: 'feedback', feedback: { texto: '', efectos: {}, tipo: 'normal', restante: 0.05 } }
    s = paso(s, { type: 'tick', dt: 0.1 }, CONTENIDO, cfg)
  }
  assert.equal(s.programada?.id, 'does_cancelo')
  while (s.fase === 'carta') s = paso(s, { type: 'tick', dt: 0.1 }, CONTENIDO, cfg)
  assert.equal(s.fase, 'interrupcion')
  assert.ok(!s.flags.includes('espacio_does'), 'la reserva se cayó')
  s = paso(s, { type: 'atender' }, CONTENIDO, cfg)
  assert.equal(s.feedback?.texto, CONTENIDO.personajes.brayan.alAbandonar)
  while (s.fase === 'feedback') s = paso(s, { type: 'tick', dt: 0.1 }, CONTENIDO, cfg)
  assert.equal(s.carta?.id, 'ruteo_espacio')
  // Probamos las tres rutas con varias semillas.
  const rutas = new Map<string, Set<string>>()
  for (let seed = 0; seed < 40; seed++) {
    for (const o of opcionesVisibles(s, CONTENIDO)) {
      const x = paso({ ...s, semilla: seed }, { type: 'elegir', i: opcionesVisibles(s, CONTENIDO).indexOf(o) }, CONTENIDO, cfg)
      if (!rutas.has(o.texto)) rutas.set(o.texto, new Set())
      rutas.get(o.texto)!.add(x.feedback!.texto)
    }
  }
  assert.ok([...rutas.get('Ir con el Ing. Rodado')!].some((t) => /Respuesta correcta/.test(t)))
  assert.ok([...rutas.get('Ir con Alberto Cawama')!].some((t) => /sábado/.test(t)))
  assert.equal(rutas.get('Volver a DOES')!.size, 2, 'DOES es 50/50')
})

test('balance: jugar bien gana la ruleta seguido; al azar casi nunca; sin jugar, nunca', () => {
  const buena = simular('buena', 60)
  const azar = simular('azar', 60)
  const quieto = simular('quieto', 30)
  assert.ok(buena.ruleta >= 0.35, `buena gana poco: ${buena.ruleta}`)
  assert.ok(buena.promedio > azar.promedio + 120, 'jugar bien debe notarse')
  assert.ok(azar.ruleta <= 0.15, `al azar gana mucho: ${azar.ruleta}`)
  assert.equal(quieto.ruleta, 0)
  assert.ok(quieto.promedio < 300)
})

test('el paseo de Cawama: pedir el Auditorio lleva al correo y casi nunca funciona', () => {
  let s: Estado = crearEstado(CONTENIDO, CFG, 5)
  s = { ...s, carta: null, cola: ['feci_espacio'], fase: 'feedback', feedback: { texto: '', efectos: {}, tipo: 'normal', restante: 0.05 } }
  s = paso(s, { type: 'tick', dt: 0.1 }, CONTENIDO, CFG)
  const ops = opcionesVisibles(s, CONTENIDO)
  const dorada = ops.findIndex((o) => o.dorada)
  assert.ok(dorada >= 0, 'la opción dorada aparece')
  s = paso(s, { type: 'elegir', i: dorada }, CONTENIDO, CFG)
  assert.ok(s.flags.includes('paseo_cawama'))
  while (s.fase === 'feedback') s = paso(s, { type: 'tick', dt: 0.1 }, CONTENIDO, CFG)
  assert.equal(s.carta?.id, 'cawama_correo')
  // La reunión: 3 burbujas sin opciones; 3 % de "CAWAMA DIJO SÍ".
  let si = 0
  for (let seed = 0; seed < 400; seed++) {
    let x: Estado = { ...s, semilla: seed, carta: null, cola: ['cawama_reunion'], fase: 'feedback', feedback: { texto: '', efectos: {}, tipo: 'normal', restante: 0.05 } }
    x = paso(x, { type: 'tick', dt: 0.1 }, CONTENIDO, CFG)
    assert.equal(opcionesVisibles(x, CONTENIDO).length, 0)
    while (x.fase === 'carta') x = paso(x, { type: 'tick', dt: 0.1 }, CONTENIDO, CFG)
    if (x.flags.includes('cawama_si')) si++
    else assert.equal(x.contadores.paseos, 1)
  }
  assert.ok(si > 0 && si < 30, `Cawama dijo sí ${si}/400 veces`)
})
