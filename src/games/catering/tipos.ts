// Contrato de datos de "¿Y EL CATERING?". El motor no sabe quién es Rodado:
// todo el contenido (tarjetas, personajes, frases) vive en src/data/catering y cumple estos tipos.

export type Pilar = 'espacio' | 'catering' | 'sponsors' | 'premio' | 'difusion' | 'jurados' | 'permisos'
export type Stat = Pilar | 'aura'
export type Efectos = Partial<Record<Stat, number>>

export const PILARES: Pilar[] = ['espacio', 'catering', 'sponsors', 'premio', 'difusion', 'jurados', 'permisos']

/** Mismos moods que el componente Mascot (repetidos aquí para que el motor no dependa de React). */
export type BugleMood = 'happy' | 'sad' | 'think' | 'party' | 'typing' | 'detective' | 'gift' | 'point'

/** Condición sobre el estado de la partida. Todas las partes que se den deben cumplirse. */
export interface Condicion {
  flags?: string[]
  sinFlags?: string[]
  min?: Efectos
  max?: Efectos
  /** Rango de días (1..14), ambos incluidos. */
  dias?: [number, number]
}

export type Animacion = 'sello' | 'billete' | 'dorado' | 'pasillo' | 'correo'

export interface Resultado {
  /** Peso relativo dentro de la opción (por defecto 1). */
  prob?: number
  /** Solo puede salir si se cumple. */
  si?: Condicion
  /** Resultado "bueno": su probabilidad sube si te llevas bien con el personaje. */
  exito?: boolean
  efectos?: Efectos
  /** Cambio de relación con el personaje de la tarjeta (de −2 a +2). */
  relacion?: number
  flags?: string[]
  quitaFlags?: string[]
  /** Contadores libres (p. ej. paseos de Cawama, correos sin leer). */
  contadores?: Record<string, number>
  /** Días que se pierden (adelanta el reloj). */
  dias?: number
  /** Id de la tarjeta que entra justo después (cadenas). */
  siguiente?: string
  /** La tarjeta puede volver a salir otro día. */
  reponer?: boolean
  /** Frase de resultado (≤ 12 palabras). */
  texto: string
  cara?: 'feliz' | 'molesto'
  anim?: Animacion
  bugle?: BugleMood
  /** Si existe, esta jugada compite por ser el "momento de la semana" del reporte. */
  momento?: string
}

export type TipoOpcion = 'buena' | 'normal' | 'absurda'

export interface Opcion {
  texto: string
  tipo: TipoOpcion
  resultados: Resultado[]
  /** Brilla en dorado (el Auditorio FECI). */
  dorada?: boolean
  /** La opción solo aparece si se cumple. */
  si?: Condicion
}

export type TipoTarjeta = 'encuentro' | 'puerta' | 'llamada' | 'ruteo' | 'suerte' | 'reunion' | 'correo'

export interface Tarjeta {
  id: string
  tipo: TipoTarjeta
  personaje?: string
  locacion: string
  globo: string
  /** Globo alternativo si la relación con el personaje es negativa. */
  globoEnojado?: string
  /** Reunión: burbujas que se pasan solas mientras corre el tiempo. */
  burbujas?: string[]
  opciones: Opcion[]
  /** Qué pasa si se acaba el tiempo sin decidir. */
  sinRespuesta: Resultado | Resultado[]
  requiere?: Condicion
  peso?: number
  /** Solo entra encadenada (por `siguiente` o por una interrupción). */
  encadenada?: boolean
  /** Segundos de decisión fijos para esta tarjeta. */
  segundos?: number
}

export interface Interrupcion {
  id: string
  titulo: string
  detalle?: string
  requiere?: Condicion
  /** Peso relativo frente a otras interrupciones posibles. */
  peso?: number
  /** Lo que pasa apenas cae la notificación (p. ej. pierdes la reserva). */
  alAparecer?: Resultado
  /** Tarjeta de ruteo a la que vas si la atiendes. */
  ruteo: string
  /** Días que aguanta abierta si te quedas. */
  plazoDias: number
  /** Castigo si se vence sin atenderla. */
  alVencer: Resultado
}

export interface Notificacion {
  id: string
  texto: string
  de?: string
  requiere?: Condicion
  peso?: number
  /** Si existe, es clicable y esto es lo que da. */
  clic?: Resultado
}

export interface Personaje {
  id: string
  nombre: string
  rol: string
  emoji: string
  color: string
  /** Lo que dice si lo dejas hablando solo. */
  alAbandonar?: string
}

export interface Locacion {
  id: string
  nombre: string
  emoji: string
  color: string
}

export interface Rango {
  min: number
  emoji: string
  nombre: string
  frase: string
  bugle: BugleMood
}

/** Lo que las frases del reporte pueden mirar. */
export interface Resumen {
  stats: Record<Stat, number>
  flags: string[]
  contadores: Record<string, number>
  asistentes: number
  puntaje: number
  abandonos: number
  secreto: Secreto
}

export type Secreto = 'cawama' | 'caos' | null

export interface FrasesReporte {
  pilares: Record<Pilar, { nombre: string; emoji: string; alto: string[]; medio: string[]; bajo: string[] }>
  rangos: Rango[]
  titulares: { si: (r: Resumen) => boolean; texto: (r: Resumen) => string }[]
  lugares: { si: (r: Resumen) => boolean; texto: string }[]
  momentoPorDefecto: string
}

export interface Contenido {
  tarjetas: Tarjeta[]
  interrupciones: Interrupcion[]
  notificaciones: Notificacion[]
  personajes: Record<string, Personaje>
  reporte: FrasesReporte
}

export interface ConfigCatering {
  gameSeconds: number
  days: number
  /** Segundos por decisión según la etapa: [normal, desde día A, desde día B]. */
  secondsPerDecision: number[]
  decisionSpeedupDays: number[]
  firstDecisionSeconds: number
  feedbackSeconds: number
  interruptSeconds: number
  interruptChance: number
  prizeMinScore: number
}
