// Motor de "¿Y EL CATERING?": lógica pura, sin React ni DOM.
// `paso(estado, accion)` devuelve un estado nuevo; toda la suerte sale de un RNG con semilla guardado en el estado,
// así que una partida se puede repetir exacta (útil para pruebas y para simular balance).
import { PILARES } from './tipos.ts'
import type {
  Condicion, ConfigCatering, Contenido, Interrupcion, Opcion, Pilar, Resultado, Resumen, Secreto, Stat, Tarjeta, TipoOpcion, Animacion, BugleMood, Rango,
} from './tipos.ts'

export type Fase = 'carta' | 'feedback' | 'interrupcion' | 'fin'

export interface Entrada {
  dia: number
  texto: string
  personaje?: string
  tipo: TipoOpcion | 'tiempo' | 'abandono' | 'interrupcion' | 'vencida' | 'notif'
  momento?: string
  pesoMomento: number
}

export interface Feedback {
  texto: string
  efectos: Partial<Record<Stat, number>>
  tipo: TipoOpcion | 'tiempo' | 'abandono'
  cara?: 'feliz' | 'molesto'
  anim?: Animacion
  bugle?: BugleMood
  personaje?: string
  locacion?: string
  restante: number
}

export interface Estado {
  semilla: number
  t: number
  fase: Fase
  stats: Record<Stat, number>
  rel: Record<string, number>
  flags: string[]
  contadores: Record<string, number>
  usadas: string[]
  cola: string[]
  carta: { id: string; orden: number[]; transcurrido: number; limite: number } | null
  feedback: Feedback | null
  /** Interrupción programada para la carta actual (cae cuando el timer de decisión llega a `en`). */
  programada: { id: string; en: number } | null
  interrupcion: { id: string; transcurrido: number } | null
  emergencias: { id: string; vence: number }[]
  interrumpidas: string[]
  notifs: { uid: number; id: string; nace: number }[]
  proxNotif: number
  uid: number
  bitacora: Entrada[]
  abandonos: number
  elecciones: TipoOpcion[]
  ultimoPersonaje: string | null
  aviso: { texto: string; hasta: number } | null
  /** Cuántas tarjetas han salido (sirve de clave para animaciones y sonidos). */
  turno: number
}

export type Accion =
  | { type: 'tick'; dt: number }
  | { type: 'elegir'; i: number }
  | { type: 'atender' }
  | { type: 'quedarse' }
  | { type: 'atenderEmergencia'; id: string }
  | { type: 'clicNotif'; uid: number }

// ---------- utilidades ----------

const PESO_MOMENTO: Record<Entrada['tipo'], number> = { absurda: 3, abandono: 4, vencida: 2, buena: 1, normal: 1, tiempo: 1, interrupcion: 0, notif: 0 }
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/** mulberry32 sobre la semilla del estado (la avanza). */
export function rand(s: Estado): number {
  s.semilla = (s.semilla + 0x6d2b79f5) | 0
  let t = s.semilla
  t = Math.imul(t ^ (t >>> 15), 1 | t)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

function pick<T>(s: Estado, items: T[], peso: (x: T) => number): T | undefined {
  const total = items.reduce((a, x) => a + Math.max(0, peso(x)), 0)
  if (total <= 0) return items[0]
  let r = rand(s) * total
  for (const x of items) {
    r -= Math.max(0, peso(x))
    if (r < 0) return x
  }
  return items[items.length - 1]
}

function barajar<T>(s: Estado, a: T[]): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rand(s) * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

const indices = new WeakMap<Contenido, Map<string, Tarjeta>>()
export function tarjeta(c: Contenido, id: string): Tarjeta {
  let m = indices.get(c)
  if (!m) {
    m = new Map(c.tarjetas.map((t) => [t.id, t]))
    indices.set(c, m)
  }
  const t = m.get(id)
  if (!t) throw new Error(`Tarjeta desconocida: ${id}`)
  return t
}

export const segPorDia = (cfg: ConfigCatering) => cfg.gameSeconds / cfg.days
export const dia = (s: Pick<Estado, 't'>, cfg: ConfigCatering) => clamp(Math.floor(s.t / segPorDia(cfg)) + 1, 1, cfg.days)
export const faltan = (s: Pick<Estado, 't'>, cfg: ConfigCatering) => cfg.days - dia(s, cfg) + 1
export const modoPanico = (s: Pick<Estado, 't'>, cfg: ConfigCatering) => faltan(s, cfg) <= 3

export function cumple(s: Estado, cond: Condicion | undefined, cfg: ConfigCatering): boolean {
  if (!cond) return true
  if (cond.flags && !cond.flags.every((f) => s.flags.includes(f))) return false
  if (cond.sinFlags && cond.sinFlags.some((f) => s.flags.includes(f))) return false
  if (cond.min && Object.entries(cond.min).some(([k, v]) => s.stats[k as Stat] < (v ?? 0))) return false
  if (cond.max && Object.entries(cond.max).some(([k, v]) => s.stats[k as Stat] > (v ?? 0))) return false
  if (cond.dias) {
    const d = dia(s, cfg)
    if (d < cond.dias[0] || d > cond.dias[1]) return false
  }
  return true
}

export function tarjetaActual(s: Estado, c: Contenido): Tarjeta | null {
  return s.carta ? tarjeta(c, s.carta.id) : null
}

/** Opciones visibles de la carta actual, en el orden en que se muestran. */
export function opcionesVisibles(s: Estado, c: Contenido): Opcion[] {
  const t = tarjetaActual(s, c)
  if (!t || !s.carta) return []
  return s.carta.orden.map((i) => t.opciones[i])
}

export function globo(s: Estado, c: Contenido): string {
  const t = tarjetaActual(s, c)
  if (!t) return ''
  if (t.globoEnojado && t.personaje && (s.rel[t.personaje] ?? 0) < 0) return t.globoEnojado
  return t.globo
}

function segundosDecision(s: Estado, t: Tarjeta, cfg: ConfigCatering): number {
  if (t.segundos) return t.segundos
  if (t.burbujas?.length) return t.burbujas.length * 1.4
  if (s.elecciones.length === 0 && s.usadas.length === 0) return cfg.firstDecisionSeconds
  const d = dia(s, cfg)
  const [a, b] = cfg.decisionSpeedupDays
  const [n0, n1, n2] = cfg.secondsPerDecision
  return d >= b ? n2 : d >= a ? n1 : n0
}

// ---------- creación ----------

export function crearEstado(c: Contenido, cfg: ConfigCatering, semilla = Date.now()): Estado {
  const s: Estado = {
    semilla: semilla | 0,
    t: 0,
    fase: 'carta',
    stats: { espacio: 0, catering: 0, sponsors: 0, premio: 0, difusion: 0, jurados: 0, permisos: 0, aura: 0 },
    rel: {},
    flags: [],
    contadores: {},
    usadas: [],
    cola: [],
    carta: null,
    feedback: null,
    programada: null,
    interrupcion: null,
    emergencias: [],
    interrumpidas: [],
    notifs: [],
    proxNotif: 3,
    uid: 0,
    bitacora: [],
    abandonos: 0,
    elecciones: [],
    ultimoPersonaje: null,
    aviso: null,
    turno: 0,
  }
  for (const p of PILARES) s.stats[p] = 15 + Math.floor(rand(s) * 11)
  sacarCarta(s, c, cfg)
  return s
}

// ---------- reducer ----------

export function paso(prev: Estado, a: Accion, c: Contenido, cfg: ConfigCatering): Estado {
  if (prev.fase === 'fin') return prev
  const s = structuredClone(prev)
  switch (a.type) {
    case 'tick':
      tick(s, a.dt, c, cfg)
      break
    case 'elegir':
      elegir(s, a.i, c, cfg)
      break
    case 'atender':
      if (s.fase === 'interrupcion' && s.interrupcion) atender(s, s.interrupcion.id, c, cfg)
      break
    case 'quedarse':
      quedarse(s, c, cfg)
      break
    case 'atenderEmergencia': {
      const e = s.emergencias.find((x) => x.id === a.id)
      if (e && s.fase === 'carta') {
        s.emergencias = s.emergencias.filter((x) => x !== e)
        atender(s, e.id, c, cfg)
      }
      break
    }
    case 'clicNotif':
      clicNotif(s, a.uid, c, cfg)
      break
  }
  return s
}

function tick(s: Estado, dt: number, c: Contenido, cfg: ConfigCatering) {
  const diaAntes = dia(s, cfg)
  s.t += dt
  if (s.aviso && s.t >= s.aviso.hasta) s.aviso = null
  if (s.t >= cfg.gameSeconds) return terminar(s, c, cfg)
  if (dia(s, cfg) !== diaAntes) vencerEmergencias(s, c, cfg)
  notificaciones(s, c, cfg)

  if (s.fase === 'carta' && s.carta) {
    s.carta.transcurrido += dt
    if (s.programada && s.carta.transcurrido >= s.programada.en) return lanzarInterrupcion(s, c, cfg)
    if (s.carta.transcurrido >= s.carta.limite) sinRespuesta(s, c, cfg)
  } else if (s.fase === 'feedback' && s.feedback) {
    s.feedback.restante -= dt
    if (s.feedback.restante <= 0) {
      s.feedback = null
      sacarCarta(s, c, cfg)
    }
  } else if (s.fase === 'interrupcion' && s.interrupcion) {
    s.interrupcion.transcurrido += dt
    if (s.interrupcion.transcurrido >= cfg.interruptSeconds) quedarse(s, c, cfg)
  }
}

function sacarCarta(s: Estado, c: Contenido, cfg: ConfigCatering) {
  let t: Tarjeta | undefined
  while (!t && s.cola.length) {
    const id = s.cola.shift()!
    t = tarjeta(c, id)
  }
  if (!t) {
    const libre = (x: Tarjeta) => !x.encadenada && !s.usadas.includes(x.id) && cumple(s, x.requiere, cfg)
    let pool = c.tarjetas.filter((x) => libre(x) && (!x.personaje || x.personaje !== s.ultimoPersonaje))
    if (!pool.length) pool = c.tarjetas.filter(libre)
    if (!pool.length) pool = c.tarjetas.filter((x) => !x.encadenada && cumple(s, x.requiere, cfg))
    if (!pool.length) pool = c.tarjetas.filter((x) => !x.encadenada)
    t = pick(s, pool, (x) => x.peso ?? 1)
  }
  if (!t) return terminar(s, c, cfg)
  const visibles = t.opciones.map((o, i) => [o, i] as const).filter(([o]) => cumple(s, o.si, cfg)).map(([, i]) => i)
  const limite = segundosDecision(s, t, cfg)
  s.carta = { id: t.id, orden: barajar(s, visibles), transcurrido: 0, limite }
  s.turno++
  s.fase = 'carta'
  s.ultimoPersonaje = t.personaje ?? null
  programarInterrupcion(s, t, c, cfg)
}

function programarInterrupcion(s: Estado, t: Tarjeta, c: Contenido, cfg: ConfigCatering) {
  s.programada = null
  if (s.interrupcion || t.tipo === 'ruteo' || t.tipo === 'reunion' || s.elecciones.length < 2) return
  const chance = cfg.interruptChance * (modoPanico(s, cfg) ? 1.5 : 1)
  if (rand(s) >= chance) return
  const abiertas = new Set(s.emergencias.map((e) => e.id))
  const posibles = c.interrupciones.filter((x) => !s.interrumpidas.includes(x.id) && !abiertas.has(x.id) && cumple(s, x.requiere, cfg))
  const elegida = pick(s, posibles, (x) => x.peso ?? 1)
  if (!elegida) return
  const lim = s.carta!.limite
  s.programada = { id: elegida.id, en: lim * (0.3 + rand(s) * 0.3) }
}

function interrupcionPorId(c: Contenido, id: string): Interrupcion {
  const x = c.interrupciones.find((i) => i.id === id)
  if (!x) throw new Error(`Interrupción desconocida: ${id}`)
  return x
}

function lanzarInterrupcion(s: Estado, c: Contenido, cfg: ConfigCatering) {
  const x = interrupcionPorId(c, s.programada!.id)
  s.programada = null
  s.interrumpidas.push(x.id)
  s.interrupcion = { id: x.id, transcurrido: 0 }
  s.fase = 'interrupcion'
  if (x.alAparecer) aplicar(s, x.alAparecer, c, cfg, 'interrupcion')
  else registrar(s, cfg, { texto: x.titulo, tipo: 'interrupcion' })
}

function atender(s: Estado, id: string, c: Contenido, cfg: ConfigCatering) {
  const x = interrupcionPorId(c, id)
  const t = tarjetaActual(s, c)
  s.interrupcion = null
  s.programada = null
  let texto = 'Saliste corriendo.'
  if (t) {
    if (!s.usadas.includes(t.id)) s.usadas.push(t.id)
    if (t.personaje && t.tipo !== 'ruteo') {
      const p = c.personajes[t.personaje]
      s.rel[t.personaje] = clamp((s.rel[t.personaje] ?? 0) - 1, -2, 2)
      s.abandonos++
      texto = p?.alAbandonar ?? '¿Hola? ¿Se cortó?'
      registrar(s, cfg, {
        texto: `Dejaste a ${p?.nombre ?? t.personaje} hablando solo.`,
        personaje: t.personaje,
        tipo: 'abandono',
        momento: `Dejaste a ${p?.nombre ?? t.personaje} hablando solo para atender “${x.titulo}”.`,
      })
    }
  }
  s.cola.unshift(x.ruteo)
  s.carta = null
  s.feedback = { texto, efectos: {}, tipo: 'abandono', cara: 'molesto', personaje: t?.personaje, locacion: t?.locacion, restante: cfg.feedbackSeconds * 0.8 }
  s.fase = 'feedback'
}

function quedarse(s: Estado, c: Contenido, cfg: ConfigCatering) {
  if (s.fase !== 'interrupcion' || !s.interrupcion) return
  const x = interrupcionPorId(c, s.interrupcion.id)
  s.emergencias.push({ id: x.id, vence: dia(s, cfg) + x.plazoDias })
  s.interrupcion = null
  s.fase = s.carta ? 'carta' : 'feedback'
  if (!s.carta && !s.feedback) sacarCarta(s, c, cfg)
  s.aviso = { texto: `🚨 Pendiente: ${x.titulo}`, hasta: s.t + 1.5 }
}

function vencerEmergencias(s: Estado, c: Contenido, cfg: ConfigCatering) {
  const d = dia(s, cfg)
  const vencidas = s.emergencias.filter((e) => d > e.vence)
  if (!vencidas.length) return
  s.emergencias = s.emergencias.filter((e) => d <= e.vence)
  for (const e of vencidas) {
    const x = interrupcionPorId(c, e.id)
    aplicar(s, x.alVencer, c, cfg, 'vencida')
    s.aviso = { texto: `💥 ${x.alVencer.texto}`, hasta: s.t + 2 }
  }
}

function elegir(s: Estado, i: number, c: Contenido, cfg: ConfigCatering) {
  if (s.fase !== 'carta' || !s.carta) return
  const t = tarjeta(c, s.carta.id)
  const idx = s.carta.orden[i]
  if (idx === undefined) return
  if (t.tipo === 'llamada' && !s.flags.includes('desmuteado')) {
    s.flags.push('desmuteado')
    s.carta.transcurrido = Math.min(s.carta.limite - 0.5, s.carta.transcurrido + 1)
    s.aviso = { texto: 'Estás muteado 🔇 (−1 s)', hasta: s.t + 1.2 }
    return
  }
  const o = t.opciones[idx]
  const r = resolver(s, o.resultados, t, cfg)
  const rapido = s.carta.transcurrido < 1.5 && t.tipo !== 'ruteo'
  s.elecciones.push(o.tipo)
  if (rapido) s.stats.aura += 2
  cerrarCarta(s, t, r, o.tipo, c, cfg)
}

function sinRespuesta(s: Estado, c: Contenido, cfg: ConfigCatering) {
  const t = tarjeta(c, s.carta!.id)
  const lista = Array.isArray(t.sinRespuesta) ? t.sinRespuesta : [t.sinRespuesta]
  cerrarCarta(s, t, resolver(s, lista, t, cfg), 'tiempo', c, cfg)
}

function resolver(s: Estado, lista: Resultado[], t: Tarjeta, cfg: ConfigCatering): Resultado {
  const ok = lista.filter((r) => cumple(s, r.si, cfg))
  const rel = t.personaje ? s.rel[t.personaje] ?? 0 : 0
  return pick(s, ok.length ? ok : lista, (r) => (r.prob ?? 1) * (r.exito ? 1 + 0.15 * rel : 1))!
}

function cerrarCarta(s: Estado, t: Tarjeta, r: Resultado, tipo: Feedback['tipo'], c: Contenido, cfg: ConfigCatering) {
  if (!r.reponer && !s.usadas.includes(t.id)) s.usadas.push(t.id)
  s.programada = null
  const efectos = aplicar(s, r, c, cfg, tipo, t.personaje)
  s.feedback = { texto: r.texto, efectos, tipo, cara: r.cara, anim: r.anim, bugle: r.bugle, personaje: t.personaje, locacion: t.locacion, restante: cfg.feedbackSeconds + (r.anim ? 0.4 : 0) }
  s.carta = null
  s.fase = 'feedback'
}

/** Aplica un resultado y devuelve los efectos reales (ya recortados a 0–100). */
function aplicar(s: Estado, r: Resultado, c: Contenido, cfg: ConfigCatering, tipo: Entrada['tipo'], personaje?: string): Partial<Record<Stat, number>> {
  const reales: Partial<Record<Stat, number>> = {}
  for (const [k, v] of Object.entries(r.efectos ?? {}) as [Stat, number][]) {
    const antes = s.stats[k]
    s.stats[k] = k === 'aura' ? Math.max(0, antes + v) : clamp(antes + v, 0, 100)
    reales[k] = s.stats[k] - antes
  }
  if (personaje && r.relacion) s.rel[personaje] = clamp((s.rel[personaje] ?? 0) + r.relacion, -2, 2)
  for (const f of r.flags ?? []) if (!s.flags.includes(f)) s.flags.push(f)
  if (r.quitaFlags) s.flags = s.flags.filter((f) => !r.quitaFlags!.includes(f))
  for (const [k, v] of Object.entries(r.contadores ?? {})) s.contadores[k] = (s.contadores[k] ?? 0) + v
  if (r.siguiente) s.cola.unshift(r.siguiente)
  registrar(s, cfg, { texto: r.texto, personaje, tipo, momento: r.momento })
  if (r.dias) {
    s.t = Math.min(cfg.gameSeconds - 0.01, s.t + r.dias * segPorDia(cfg))
    vencerEmergencias(s, c, cfg)
  }
  return reales
}

function registrar(s: Estado, cfg: ConfigCatering, e: Omit<Entrada, 'dia' | 'pesoMomento'>) {
  s.bitacora.push({ ...e, dia: dia(s, cfg), pesoMomento: e.momento ? PESO_MOMENTO[e.tipo] + 1 : 0 })
}

function notificaciones(s: Estado, c: Contenido, cfg: ConfigCatering) {
  s.notifs = s.notifs.filter((n) => s.t - n.nace < 5)
  if (s.t < s.proxNotif || !c.notificaciones.length) return
  const panico = modoPanico(s, cfg)
  s.proxNotif = s.t + (panico ? 1.8 + rand(s) * 1.5 : 3.5 + rand(s) * 3)
  if (s.notifs.length >= (panico ? 5 : 3)) return
  const recientes = new Set(s.notifs.map((n) => n.id))
  const pool = c.notificaciones.filter((n) => !recientes.has(n.id) && cumple(s, n.requiere, cfg))
  const n = pick(s, pool, (x) => x.peso ?? 1)
  if (n) s.notifs.push({ uid: ++s.uid, id: n.id, nace: s.t })
}

function clicNotif(s: Estado, uid: number, c: Contenido, cfg: ConfigCatering) {
  const n = s.notifs.find((x) => x.uid === uid)
  if (!n) return
  s.notifs = s.notifs.filter((x) => x !== n)
  const data = c.notificaciones.find((x) => x.id === n.id)
  if (!data?.clic) return
  const ef = aplicar(s, data.clic, c, cfg, 'notif')
  const resumen = Object.entries(ef).filter(([, v]) => v).map(([k, v]) => `${v! > 0 ? '+' : ''}${v} ${k === 'aura' ? 'Aura' : c.reporte.pilares[k as Pilar].nombre}`).join(' ')
  s.aviso = { texto: `${data.clic.texto}${resumen ? ` (${resumen})` : ''}`, hasta: s.t + 1.6 }
}

function terminar(s: Estado, c: Contenido, cfg: ConfigCatering) {
  s.t = Math.min(s.t, cfg.gameSeconds)
  const abiertas = s.emergencias
  s.emergencias = []
  for (const e of abiertas) aplicar(s, { ...interrupcionPorId(c, e.id).alVencer, dias: 0 }, c, cfg, 'vencida')
  s.carta = null
  s.feedback = null
  s.interrupcion = null
  s.programada = null
  s.notifs = []
  s.fase = 'fin'
}

// ---------- reporte ----------

export interface LineaPilar { pilar: Pilar; nombre: string; emoji: string; valor: number; estado: 'ok' | 'meh' | 'mal'; frase: string }

export interface Reporte {
  pilares: LineaPilar[]
  asistentes: number
  puntaje: number
  desglose: { base: number; asistencia: number; aura: number; abandonos: number; pasillo: boolean; reja: boolean; caos: number }
  rango: Rango
  titular: string
  lugar: string
  momento: string
  aura: number
  paseos: number
  correos: number
  secreto: Secreto
  premio: boolean
}

export const PESOS: Record<Pilar, number> = { espacio: 0.2, catering: 0.15, sponsors: 0.15, premio: 0.1, difusion: 0.15, jurados: 0.1, permisos: 0.15 }

export function calcularReporte(fin: Estado, c: Contenido, cfg: ConfigCatering): Reporte {
  const s = structuredClone(fin)
  const R = c.reporte
  const stats = { ...s.stats }
  // El premio sube con lo que pusieron los sponsors.
  stats.premio = clamp(Math.round(stats.premio + stats.sponsors * 0.25), 0, 100)

  const secreto: Secreto = s.flags.includes('cawama_si')
    ? 'cawama'
    : s.elecciones.length >= 6 && s.elecciones.every((e) => e === 'absurda')
      ? 'caos'
      : null

  const asistencia = clamp((stats.difusion * 0.5 + stats.premio * 0.25 + stats.catering * 0.25) * (0.85 + rand(s) * 0.3), 0, 100)
  const asistentes = Math.round(asistencia * 2.2) + (stats.espacio < 20 ? 0 : 4)

  const base = PILARES.reduce((a, p) => a + stats[p] * PESOS[p], 0) * 10
  const aura = Math.min(50, stats.aura)
  const bonusAsis = Math.round(asistencia)
  const pasillo = stats.espacio < 20
  const reja = stats.permisos < 30 && stats.sponsors > 50
  const caos = secreto === 'caos' ? 200 : 0
  let puntaje = base + bonusAsis + aura - 20 * s.abandonos + caos
  if (pasillo) puntaje *= 0.8
  if (reja) puntaje -= 50
  puntaje = Math.max(0, Math.round(puntaje))

  const rango = [...R.rangos].sort((a, b) => b.min - a.min).find((r) => puntaje >= r.min) ?? R.rangos[R.rangos.length - 1]
  const resumen: Resumen = { stats, flags: s.flags, contadores: s.contadores, asistentes, puntaje, abandonos: s.abandonos, secreto }

  const pilares: LineaPilar[] = PILARES.map((p) => {
    const v = Math.round(stats[p])
    const estado = v >= 60 ? 'ok' : v >= 30 ? 'meh' : 'mal'
    const f = R.pilares[p]
    const lista = estado === 'ok' ? f.alto : estado === 'meh' ? f.medio : f.bajo
    return { pilar: p, nombre: f.nombre, emoji: f.emoji, valor: v, estado, frase: lista[Math.floor(rand(s) * lista.length)] }
  })

  const titular = (R.titulares.find((x) => x.si(resumen)) ?? R.titulares[R.titulares.length - 1]).texto(resumen)
  const lugar = (R.lugares.find((x) => x.si(resumen)) ?? R.lugares[R.lugares.length - 1]).texto
  const candidatos = s.bitacora.filter((e) => e.momento)
  const top = candidatos.reduce<Entrada | null>((m, e) => (!m || e.pesoMomento >= m.pesoMomento ? e : m), null)

  return {
    pilares,
    asistentes,
    puntaje,
    desglose: { base: Math.round(base), asistencia: bonusAsis, aura, abandonos: s.abandonos, pasillo, reja, caos },
    rango,
    titular,
    lugar,
    momento: top?.momento ?? R.momentoPorDefecto,
    aura: stats.aura,
    paseos: s.contadores.paseos ?? 0,
    correos: s.contadores.correos ?? 0,
    secreto,
    premio: puntaje >= cfg.prizeMinScore,
  }
}
