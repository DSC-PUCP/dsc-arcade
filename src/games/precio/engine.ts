// Motor de "Precio Justo Tech": lógica pura, sin React ni DOM (corre en las pruebas de Node).
// La laptop (host) es la única autoridad: aplica `paso(estado, accion, cfg)` a cada intención que llega de
// los celulares y difunde `vista(...)`, una foto pública del estado que nunca revela apuestas ajenas antes de tiempo.
import type { Producto } from '../../data/precio/productos.ts'

export type Fase = 'lobby' | 'apuesta' | 'revelacion' | 'final'

export interface ConfigPrecio {
  rounds: number
  secondsPerBid: number
  maxPlayers: number
  maxBid: number
  /** Margen (en %) para "¡PRECIO JUSTO!": apuesta a ≤ exactPct % del precio sin pasarse. */
  exactPct: number
  winnerBonus: number
  exactBonus: number
  /** Si juega una sola persona, promedio de puntos por ronda para ganar el giro. */
  prizeMinAvgSolo: number
  /** Probabilidad de colar un producto trampa en la partida. */
  trapChance: number
}

export interface Jugador {
  id: string
  nombre: string
  /** Índice en AVATARES. */
  avatar: number
  puntos: number
  /** Ronda (0-based) en la que entró: 0 si estaba desde el inicio. */
  desdeRonda: number
}

export interface FilaResultado {
  id: string
  monto: number | null
  /** Puntos por cercanía (0 si se pasó o no apostó). */
  base: number
  bonus: number
  puntos: number
  pasado: boolean
  ganador: boolean
  exacto: boolean
}

export interface ResultadoRonda {
  ronda: number
  productoId: string
  precio: number
  /** Ordenadas de menor a mayor apuesta; quienes no apostaron van al final. */
  filas: FilaResultado[]
  ganadores: string[]
  todosPasados: boolean
  nadieAposto: boolean
}

export interface Estado {
  /** Número de partida en esta sala (sube en cada "empezar"); los celulares lo usan para no mezclar rondas. */
  partida: number
  fase: Fase
  jugadores: Jugador[]
  expulsados: string[]
  productos: Producto[]
  /** Índice de la ronda actual (0-based). */
  ronda: number
  apuestas: Record<string, number>
  /** Momento (ms) en que se cierran las apuestas. */
  cierre: number
  resultado: ResultadoRonda | null
  historial: ResultadoRonda[]
}

export type Accion =
  | { t: 'unirse'; id: string; nombre: unknown }
  | { t: 'expulsar'; id: string }
  | { t: 'empezar'; productos: Producto[]; ahora: number }
  | { t: 'apostar'; id: string; ronda: unknown; monto: unknown }
  | { t: 'cerrar' }
  | { t: 'tick'; ahora: number }
  | { t: 'siguiente'; ahora: number }
  | { t: 'reiniciar' }

export const AVATARES: { emoji: string; color: string }[] = [
  { emoji: '🦊', color: '#ffb86b' },
  { emoji: '🐸', color: '#7be36f' },
  { emoji: '🐙', color: '#b9b3ff' },
  { emoji: '🦄', color: '#ffb3d9' },
  { emoji: '🐼', color: '#ffffff' },
  { emoji: '🐯', color: '#ffd23f' },
  { emoji: '🦖', color: '#9fd8ff' },
  { emoji: '🐝', color: '#fff3a8' },
  { emoji: '🦉', color: '#ff8f8f' },
  { emoji: '🐳', color: '#a8f0e0' },
]

export const MAX_NOMBRE = 12

export function crearEstado(): Estado {
  return { partida: 0, fase: 'lobby', jugadores: [], expulsados: [], productos: [], ronda: 0, apuestas: {}, cierre: 0, resultado: null, historial: [] }
}

// ---------------------------------------------------------------- validación

/** Limpia un nombre que llega del celular: sin controles, espacios colapsados, máx. 12 caracteres (cuenta emojis bien). */
export function limpiarNombre(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  // oxlint-disable-next-line no-control-regex
  const s = raw.replace(/[\u0000-\u001f\u007f-\u009f<>]/g, '').replace(/\s+/g, ' ').trim()
  const cortado = Array.from(s).slice(0, MAX_NOMBRE).join('').trim()
  return cortado || null
}

/** Si el nombre ya existe (sin importar mayúsculas), le agrega " 2", " 3"… sin pasar del máximo. */
export function nombreUnico(nombre: string, usados: string[]): string {
  const set = new Set(usados.map((n) => n.toLowerCase()))
  if (!set.has(nombre.toLowerCase())) return nombre
  for (let k = 2; ; k++) {
    const suf = ` ${k}`
    const cand = Array.from(nombre).slice(0, MAX_NOMBRE - suf.length).join('').trim() + suf
    if (!set.has(cand.toLowerCase())) return cand
  }
}

/** Monto válido: número (o texto numérico) entre 0 y maxBid, redondeado a décimos. Si no, null. */
export function validarMonto(raw: unknown, maxBid: number): number | null {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : NaN
  if (!Number.isFinite(n) || n < 0 || n > maxBid) return null
  return Math.round(n * 10) / 10
}

// ---------------------------------------------------------------- puntaje

/**
 * Puntaje de una ronda (reglas de la tele):
 * - Te pasas del precio → 0.
 * - Si no te pasas → round(100 × apuesta / precio) (si el precio es S/ 0 y apostaste 0 → 100).
 * - El más cercano sin pasarse gana la ronda (+winnerBonus; empates exactos ganan todos).
 * - A ≤ exactPct % sin pasarse → "¡PRECIO JUSTO!" (+exactBonus).
 * - Si todos se pasan, nadie gana la ronda.
 */
export function puntuar(precio: number, apuestas: Record<string, number>, ids: string[], cfg: Pick<ConfigPrecio, 'exactPct' | 'winnerBonus' | 'exactBonus'>, ronda = 0, productoId = ''): ResultadoRonda {
  const EPS = 1e-9
  const filas: FilaResultado[] = ids.map((id) => {
    const monto = typeof apuestas[id] === 'number' ? apuestas[id] : null
    if (monto === null) return { id, monto, base: 0, bonus: 0, puntos: 0, pasado: false, ganador: false, exacto: false }
    const pasado = monto > precio + EPS
    const base = pasado ? 0 : precio <= 0 ? 100 : Math.min(100, Math.round((100 * monto) / precio))
    const exacto = !pasado && (precio <= 0 ? monto <= EPS : (precio - monto) / precio <= cfg.exactPct / 100 + EPS)
    return { id, monto, base, bonus: 0, puntos: 0, pasado, ganador: false, exacto }
  })
  const validas = filas.filter((f) => f.monto !== null && !f.pasado)
  const mejor = validas.length ? Math.max(...validas.map((f) => f.monto!)) : null
  for (const f of filas) {
    f.ganador = mejor !== null && f.monto !== null && !f.pasado && Math.abs(f.monto - mejor) < EPS
    f.bonus = (f.ganador ? cfg.winnerBonus : 0) + (f.exacto ? cfg.exactBonus : 0)
    f.puntos = f.base + f.bonus
  }
  filas.sort((a, b) => (a.monto === null ? 1 : 0) - (b.monto === null ? 1 : 0) || (a.monto ?? 0) - (b.monto ?? 0))
  const conApuesta = filas.filter((f) => f.monto !== null)
  return {
    ronda,
    productoId,
    precio,
    filas,
    ganadores: filas.filter((f) => f.ganador).map((f) => f.id),
    todosPasados: conApuesta.length > 0 && validas.length === 0,
    nadieAposto: conApuesta.length === 0,
  }
}

// ---------------------------------------------------------------- transiciones

export function paso(e: Estado, a: Accion, cfg: ConfigPrecio): Estado {
  switch (a.t) {
    case 'unirse': {
      if (e.fase === 'final' || e.expulsados.includes(a.id)) return e
      if (e.jugadores.some((j) => j.id === a.id)) return e
      const max = Math.min(cfg.maxPlayers, AVATARES.length)
      if (e.jugadores.length >= max) return e
      const limpio = limpiarNombre(a.nombre)
      if (!limpio) return e
      const usados = new Set(e.jugadores.map((j) => j.avatar))
      const avatar = AVATARES.findIndex((_, i) => !usados.has(i))
      const j: Jugador = {
        id: a.id,
        nombre: nombreUnico(limpio, e.jugadores.map((x) => x.nombre)),
        avatar,
        puntos: 0,
        desdeRonda: e.fase === 'lobby' ? 0 : e.ronda,
      }
      return { ...e, jugadores: [...e.jugadores, j] }
    }
    case 'expulsar': {
      if (!e.jugadores.some((j) => j.id === a.id)) return e
      const apuestas = { ...e.apuestas }
      delete apuestas[a.id]
      return { ...e, jugadores: e.jugadores.filter((j) => j.id !== a.id), expulsados: [...e.expulsados, a.id], apuestas }
    }
    case 'empezar': {
      if (e.fase !== 'lobby' || !e.jugadores.length || !a.productos.length) return e
      return {
        ...e,
        partida: e.partida + 1,
        fase: 'apuesta',
        productos: a.productos,
        ronda: 0,
        apuestas: {},
        cierre: a.ahora + cfg.secondsPerBid * 1000,
        resultado: null,
        historial: [],
        jugadores: e.jugadores.map((j) => ({ ...j, puntos: 0, desdeRonda: 0 })),
      }
    }
    case 'apostar': {
      if (e.fase !== 'apuesta' || a.ronda !== e.ronda) return e
      if (!e.jugadores.some((j) => j.id === a.id)) return e
      const monto = validarMonto(a.monto, cfg.maxBid)
      if (monto === null || e.apuestas[a.id] === monto) return e
      return { ...e, apuestas: { ...e.apuestas, [a.id]: monto } }
    }
    case 'cerrar': {
      if (e.fase !== 'apuesta') return e
      const p = e.productos[e.ronda]
      const r = puntuar(p.precio, e.apuestas, e.jugadores.map((j) => j.id), cfg, e.ronda, p.id)
      const ganado = new Map(r.filas.map((f) => [f.id, f.puntos]))
      return {
        ...e,
        fase: 'revelacion',
        resultado: r,
        historial: [...e.historial, r],
        jugadores: e.jugadores.map((j) => ({ ...j, puntos: j.puntos + (ganado.get(j.id) ?? 0) })),
      }
    }
    case 'tick':
      return e.fase === 'apuesta' && a.ahora >= e.cierre ? paso(e, { t: 'cerrar' }, cfg) : e
    case 'siguiente': {
      if (e.fase !== 'revelacion') return e
      if (e.ronda + 1 >= e.productos.length) return { ...e, fase: 'final' }
      return { ...e, fase: 'apuesta', ronda: e.ronda + 1, apuestas: {}, resultado: null, cierre: a.ahora + cfg.secondsPerBid * 1000 }
    }
    case 'reiniciar':
      return { ...crearEstado(), partida: e.partida, jugadores: e.jugadores.map((j) => ({ ...j, puntos: 0, desdeRonda: 0 })), expulsados: e.expulsados }
  }
}

/** ¿Ya apostaron todos los jugadores "despiertos"? (Si no hay ninguno despierto, no cierra antes de tiempo.) */
export function todosApostaron(e: Estado, despiertos?: (id: string) => boolean): boolean {
  if (e.fase !== 'apuesta') return false
  const activos = e.jugadores.filter((j) => !despiertos || despiertos(j.id))
  return activos.length > 0 && activos.every((j) => typeof e.apuestas[j.id] === 'number')
}

// ---------------------------------------------------------------- ranking y premio

export interface Puesto {
  jugador: Jugador
  puesto: number
  victorias: number
  exactos: number
}

/** Ranking: puntos → rondas ganadas → precios justos. Empate total = mismo puesto. */
export function ranking(e: Pick<Estado, 'jugadores' | 'historial'>, puntos?: (j: Jugador) => number): Puesto[] {
  const pts = puntos ?? ((j: Jugador) => j.puntos)
  const filas = e.jugadores.map((jugador) => ({
    jugador,
    puesto: 0,
    victorias: e.historial.filter((r) => r.ganadores.includes(jugador.id)).length,
    exactos: e.historial.filter((r) => r.filas.some((f) => f.id === jugador.id && f.exacto)).length,
  }))
  const cmp = (a: (typeof filas)[number], b: (typeof filas)[number]) =>
    pts(b.jugador) - pts(a.jugador) || b.victorias - a.victorias || b.exactos - a.exactos
  filas.sort((a, b) => cmp(a, b))
  filas.forEach((f, i) => {
    f.puesto = i > 0 && cmp(filas[i - 1], f) === 0 ? filas[i - 1].puesto : i + 1
  })
  return filas
}

/** Rondas que jugó alguien (cuenta desde que entró). */
export function rondasJugadas(e: Pick<Estado, 'productos'>, j: Jugador): number {
  return Math.max(1, e.productos.length - j.desdeRonda)
}

export interface Premio {
  ganadores: Jugador[]
  /** true si los ganadores se llevan el giro de ruleta. */
  gira: boolean
  motivo: 'gana' | 'solo-ok' | 'solo-bajo' | 'sin-puntos'
}

/**
 * Quién gira la ruleta:
 * - 2+ jugadores: el (o los, si empatan en todo) primer puesto, si tiene más de 0 puntos.
 * - 1 jugador: solo si su promedio por ronda llega a prizeMinAvgSolo.
 */
export function premio(e: Estado, cfg: Pick<ConfigPrecio, 'prizeMinAvgSolo'>): Premio {
  const r = ranking(e)
  const ganadores = r.filter((p) => p.puesto === 1).map((p) => p.jugador)
  if (!ganadores.length || ganadores[0].puntos <= 0) return { ganadores: [], gira: false, motivo: 'sin-puntos' }
  if (e.jugadores.length === 1) {
    const j = e.jugadores[0]
    const ok = j.puntos / rondasJugadas(e, j) >= cfg.prizeMinAvgSolo
    return { ganadores, gira: ok, motivo: ok ? 'solo-ok' : 'solo-bajo' }
  }
  return { ganadores, gira: true, motivo: 'gana' }
}

// ---------------------------------------------------------------- selección de productos

export type Nivel = 'bajo' | 'medio' | 'alto' | 'top'
export const NIVELES: Nivel[] = ['bajo', 'medio', 'alto', 'top']

export function nivel(precio: number): Nivel {
  return precio < 60 ? 'bajo' : precio < 400 ? 'medio' : precio < 2000 ? 'alto' : 'top'
}

function barajar<T>(a: T[], rng: () => number): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

/**
 * Escoge `n` productos mezclando rangos de precio (nunca dos del mismo rango seguidos mientras haya de dónde escoger)
 * y, con probabilidad `trapChance`, cuela UN producto trampa (nunca en la primera ronda).
 * `evitar`: ids usados hace poco; se usan solo si no queda otra.
 */
export function elegirProductos(lista: Producto[], n: number, rng: () => number = Math.random, trapChance = 0, evitar: string[] = []): Producto[] {
  const viejo = new Set(evitar)
  const frescosPrimero = (xs: Producto[]) => {
    const b = barajar(xs, rng)
    return [...b.filter((p) => !viejo.has(p.id)), ...b.filter((p) => viejo.has(p.id))]
  }
  const normales = lista.filter((p) => !p.trampa)
  const pools = new Map<Nivel, Producto[]>(NIVELES.map((nv) => [nv, frescosPrimero(normales.filter((p) => nivel(p.precio) === nv))]))
  const total = Math.min(n, normales.length)
  const orden: Nivel[] = []
  while (orden.length < total) {
    const ciclo = barajar(NIVELES, rng)
    if (orden.length && ciclo[0] === orden[orden.length - 1]) ciclo.push(ciclo.shift()!)
    orden.push(...ciclo)
  }
  const usados = new Set<string>()
  const out: Producto[] = []
  for (const nv of orden.slice(0, total)) {
    const pool = pools.get(nv)!
    let p = pool.find((x) => !usados.has(x.id))
    if (!p) {
      // rango agotado: cualquier otro que no sea del mismo rango que el anterior, o cualquiera
      const prev = out.length ? nivel(out[out.length - 1].precio) : null
      const resto = frescosPrimero(normales.filter((x) => !usados.has(x.id)))
      p = resto.find((x) => nivel(x.precio) !== prev) ?? resto[0]
    }
    if (!p) break
    usados.add(p.id)
    out.push(p)
  }
  const trampas = frescosPrimero(lista.filter((p) => p.trampa))
  if (out.length >= 3 && trampas.length && rng() < trapChance) {
    const i = 1 + Math.floor(rng() * (out.length - 1))
    out[i] = trampas[0]
  }
  return out
}

// ---------------------------------------------------------------- vista pública (lo que se difunde)

export interface JugadorVista {
  id: string
  nombre: string
  avatar: number
  puntos: number
  puesto: number
  apostado: boolean
  conectado: boolean
}

export interface Vista {
  v: 1
  partida: number
  fase: Fase
  /** 1-based. */
  ronda: number
  total: number
  producto: { nombre: string; emoji: string; specs: string[] } | null
  /** ms que faltan para cerrar apuestas (relativo: cada celular lo suma a su propio reloj). */
  msLeft: number
  jugadores: JugadorVista[]
  /** En revelación: ya se mostró el veredicto en la laptop (antes de eso no se manda nada del resultado). */
  revelado: boolean
  resultado: (Omit<ResultadoRonda, 'ronda' | 'productoId'> & { dato: string }) | null
  /** Final: ids que giran la ruleta. */
  premio: string[]
  expulsados: string[]
  lleno: boolean
  maxPlayers: number
}

export function vista(e: Estado, cfg: ConfigPrecio, o: { ahora: number; revelado: boolean; conectado?: (id: string) => boolean }): Vista {
  const oculto = e.fase === 'revelacion' && !o.revelado
  const ganadoAhora = new Map(oculto && e.resultado ? e.resultado.filas.map((f) => [f.id, f.puntos]) : [])
  const visibles = (j: Jugador) => j.puntos - (ganadoAhora.get(j.id) ?? 0)
  const hist = oculto ? e.historial.slice(0, -1) : e.historial
  const puestos = new Map(ranking({ jugadores: e.jugadores, historial: hist }, visibles).map((p) => [p.jugador.id, p.puesto]))
  const p = e.fase === 'lobby' ? null : e.productos[e.ronda] ?? null
  const max = Math.min(cfg.maxPlayers, AVATARES.length)
  return {
    v: 1,
    partida: e.partida,
    fase: e.fase,
    ronda: e.ronda + 1,
    total: e.productos.length || cfg.rounds,
    producto: p && e.fase !== 'final' ? { nombre: p.nombre, emoji: p.emoji, specs: p.specs } : null,
    msLeft: e.fase === 'apuesta' ? Math.max(0, e.cierre - o.ahora) : 0,
    jugadores: e.jugadores.map((j) => ({
      id: j.id,
      nombre: j.nombre,
      avatar: j.avatar,
      puntos: visibles(j),
      puesto: puestos.get(j.id) ?? 0,
      apostado: e.fase === 'apuesta' && typeof e.apuestas[j.id] === 'number',
      conectado: o.conectado ? o.conectado(j.id) : true,
    })),
    revelado: e.fase === 'revelacion' && o.revelado,
    resultado:
      e.fase === 'revelacion' && o.revelado && e.resultado && p
        ? { precio: e.resultado.precio, filas: e.resultado.filas, ganadores: e.resultado.ganadores, todosPasados: e.resultado.todosPasados, nadieAposto: e.resultado.nadieAposto, dato: p.dato }
        : null,
    premio: e.fase === 'final' ? (() => { const pr = premio(e, cfg); return pr.gira ? pr.ganadores.map((j) => j.id) : [] })() : [],
    expulsados: e.expulsados,
    lleno: e.jugadores.length >= max,
    maxPlayers: max,
  }
}

// ---------------------------------------------------------------- formato

/** "S/ 1 234.5" con espacio duro como separador de miles. */
export function soles(n: number): string {
  const r = Math.round(n * 10) / 10
  const [ent, dec] = Math.abs(r).toFixed(1).split('.')
  const miles = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')
  return `${r < 0 ? '-' : ''}S/\u00a0${miles}${dec !== '0' ? `.${dec}` : ''}`
}
