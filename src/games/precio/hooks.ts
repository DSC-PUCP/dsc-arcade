import { useEffect, useState } from 'react'

/** Fuerza un re-render cada `ms` (para timers y "conectado hace X s"). */
export function useNow(ms: number, activo = true): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!activo) return
    const id = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(id)
  }, [ms, activo])
  return now
}

const PUESTO = ['🥇', '🥈', '🥉']
/** 1 → 🥇, 4 → #4 */
export const ordinal = (n: number) => (n >= 1 && n <= 3 ? PUESTO[n - 1] : `#${n}`)

/** ['Ana', 'Beto', 'Cami'] → "Ana, Beto y Cami" */
export const listaNombres = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`)
