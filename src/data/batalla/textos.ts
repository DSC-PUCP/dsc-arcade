// Textos de "Batalla de Equipos": equipos, frases de explosión y de final. Cortos: se leen a 1–2 m.
import type { TeamId } from '../../games/batalla/engine.ts'

export interface EquipoInfo {
  nombre: string
  corto: string
  emoji: string
  /** Fondo del equipo y color de texto encima. */
  color: string
  tinta: string
  /** Fondo suave para su tablero. */
  suave: string
}

export const EQUIPOS: Record<TeamId, EquipoInfo> = {
  A: { nombre: 'Modo Claro', corto: 'Claro', emoji: '☀️', color: '#FFD23F', tinta: '#2B2670', suave: '#FFF6D6' },
  B: { nombre: 'Modo Oscuro', corto: 'Oscuro', emoji: '🌙', color: '#3F3797', tinta: '#FFFFFF', suave: '#E4E1FF' },
}

/** Colores y figuras de las 4 opciones (iguales en laptop y celular). */
export const OPCIONES = [
  { color: '#FF6B6B', figura: '▲' },
  { color: '#6FB7FF', figura: '◆' },
  { color: '#FFD23F', figura: '●' },
  { color: '#7BE36F', figura: '■' },
] as const

export const FRASES = {
  tocado: ['¡500 Internal Server Error!', '¡Le diste al rack!', 'Deploy un viernes: confirmado 🔥', '¡Eso dolió en producción!', 'Se cayó la base de datos 😵'],
  agua: ['404: ahí no había nada', 'Solo le diste al aire acondicionado', 'Timeout… pura agua', 'Ping sin respuesta'],
  hundido: ['¡Server fuera de línea!', '¡Rack hecho cenizas!', 'Status page en rojo', '¡Al fin cayó!'],
  ronda: ['¡Responde rápido, causa!', 'Acierta y cargas bombas 💣', 'El más rápido tira cruz ⚡', 'Coordinen con su equipo 👀'],
  nadie: 'Nadie acertó… nadie dispara 🤷',
}

export const FINAL: Record<'flota' | 'celdas' | 'punteria' | 'rapidez' | 'empate', string> = {
  flota: 'Tumbó todo el datacenter rival',
  celdas: 'Tumbó más celdas del rival',
  punteria: 'Empate en celdas: ganó por mejor puntería',
  rapidez: 'Empate total: ganó por responder más rápido',
  empate: 'Empate técnico: los dos datacenters en pie',
}

export const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]
