// Utilidades de presentación compartidas por laptop y celular (sin React).
import { resolveSeconds, rival, type Snap, type TeamId } from './engine'

export interface Mark { cell: number; kind: 'mine' | 'mate'; label?: string; cross?: boolean; arm?: boolean }

const LETRAS = 'ABCDEFGHIJ'
export const coord = (size: number, cell: number) => `${LETRAS[cell % size]}${Math.floor(cell / size) + 1}`
export const letra = (i: number) => LETRAS[i]
export const iniciales = (name: string) => name.trim().slice(0, 2).toUpperCase()

/**
 * Momento (ms desde que empieza la resolución) en que cae la explosión i de n.
 * Hasta ~0,95 s entre bombas para que se lea cada una; los últimos 2 s de la fase quedan para el resumen.
 */
export function eventTime(i: number, n: number) {
  const d = resolveSeconds(n) * 1000
  return 700 + i * Math.min(950, (d - 3500) / Math.max(1, n))
}

/** Cuántas explosiones ya "cayeron" según el tiempo restante de la fase. */
export function shownEvents(s: Snap, leftMs: number | null) {
  const n = s.ev.length
  if (s.ph === 'end') return n
  if (s.ph !== 'resolve' || leftMs === null) return 0
  const elapsed = resolveSeconds(n) * 1000 - leftMs
  let k = 0
  while (k < n && eventTime(k, n) <= elapsed) k++
  return k
}

/** Oculta los disparos de las explosiones que todavía no "caen" en la animación. */
export function maskShots(s: Snap, shown: number): Record<TeamId, string> {
  const st = { A: s.st.A.split(''), B: s.st.B.split('') }
  s.ev.slice(shown).forEach((e) => e.cells.forEach((c) => { st[rival(e.team)][c.cell] = '.' }))
  return { A: st.A.join(''), B: st.B.join('') }
}

/** Agrega los brazos de la bomba en cruz a las miras. */
export function withArms(size: number, marks: Mark[]): Mark[] {
  const arms: Mark[] = []
  for (const m of marks) if (m.cross) {
    const r = Math.floor(m.cell / size), c = m.cell % size
    for (const [y, x] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (y >= 0 && x >= 0 && y < size && x < size) arms.push({ cell: y * size + x, kind: m.kind, arm: true })
    }
  }
  return [...arms, ...marks]
}

export const mmss = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`
