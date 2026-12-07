import type { Contenido } from '../../games/catering/tipos.ts'
import { TARJETAS } from './tarjetas.ts'
import { INTERRUPCIONES } from './interrupciones.ts'
import { NOTIFICACIONES } from './notificaciones.ts'
import { PERSONAJES } from './personajes.ts'
import { REPORTE } from './reporte.ts'

/** Todo el contenido del juego, listo para el motor. */
export const CONTENIDO: Contenido = {
  tarjetas: TARJETAS,
  interrupciones: INTERRUPCIONES,
  notificaciones: NOTIFICACIONES,
  personajes: PERSONAJES,
  reporte: REPORTE,
}
