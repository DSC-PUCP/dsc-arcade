// Geometría de la recta numérica de la revelación (pura, sin DOM).
// Con montos muy separados (S/ 15 vs S/ 6 000) usa escala logarítmica; si no, lineal centrada en el rango.

export interface Escala {
  tipo: 'lin' | 'log'
  /** Posición 0..1 de un monto en la recta. */
  pos: (v: number) => number
  /** Montos donde dibujar marcas. */
  marcas: number[]
}

const PAD = 0.08

function niceStep(span: number, objetivo = 5): number {
  const raw = span / objetivo
  const p = 10 ** Math.floor(Math.log10(raw))
  const f = raw / p
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p
}

export function escala(valores: number[]): Escala {
  const vs = valores.filter((v) => Number.isFinite(v) && v >= 0)
  if (!vs.length) return { tipo: 'lin', pos: () => 0.5, marcas: [] }
  const lo = Math.min(...vs)
  const hi = Math.max(...vs)
  const usarLog = hi / Math.max(lo, 1) > 6
  if (usarLog) {
    const f = (v: number) => Math.log10(Math.max(0, v) + 1)
    const a = f(lo)
    const b = f(hi)
    const span = b - a || 1
    const d0 = a - span * PAD
    const d1 = b + span * PAD
    const pos = (v: number) => (f(v) - d0) / (d1 - d0)
    const marcas: number[] = []
    for (let e = 0; e <= 6; e++) {
      for (const m of [1, 2, 5]) {
        const v = m * 10 ** e
        const x = pos(v)
        if (x >= 0.02 && x <= 0.98) marcas.push(v)
      }
    }
    // si hay demasiadas, deja solo potencias de 10
    return { tipo: 'log', pos, marcas: marcas.length > 9 ? marcas.filter((v) => Math.log10(v) % 1 === 0) : marcas }
  }
  let a = lo
  let b = hi
  if (b - a < Math.max(1, hi * 0.1)) {
    const mid = (a + b) / 2
    const half = Math.max(1, mid * 0.25)
    a = mid - half
    b = mid + half
  }
  const span = b - a
  const d0 = Math.max(lo > 0 ? 0 : -span * PAD, a - span * PAD)
  const d1 = b + span * PAD
  const pos = (v: number) => (v - d0) / (d1 - d0)
  // marcas cada S/ 1 como mínimo: "0.2" en una recta de soles confunde (pasa con trampas de S/ 0)
  const step = Math.max(1, niceStep(d1 - d0))
  const marcas: number[] = []
  for (let v = Math.ceil(d0 / step) * step; v <= d1; v += step) {
    const x = pos(v)
    if (v >= 0 && x >= 0.02 && x <= 0.98) marcas.push(Math.round(v * 10) / 10)
  }
  return { tipo: 'lin', pos, marcas }
}

/**
 * Reparte fichas (ya ordenadas por x) en carriles para que no se tapen.
 * `ancho`: ancho de una ficha en la misma unidad que x (fracción de la recta). Máximo `maxCarriles`;
 * si no entra, va al carril que quedó más libre.
 */
export function carriles(xs: number[], ancho: number, maxCarriles = 4): number[] {
  const fin: number[] = []
  return xs.map((x) => {
    let c = fin.findIndex((f) => x - f >= ancho)
    if (c === -1 && fin.length < maxCarriles) c = fin.length
    if (c === -1) c = fin.indexOf(Math.min(...fin))
    fin[c] = x
    return c
  })
}

/** Etiqueta corta para una marca: 1 500 → "1.5k". */
export function etiquetaMarca(v: number): string {
  if (v >= 1000) return `${+(v / 1000).toFixed(1)}k`
  return `${+v.toFixed(1)}`
}
