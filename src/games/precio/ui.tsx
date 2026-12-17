import { useEffect, useState } from 'react'
import { AVATARES, soles } from './engine'

export function Avatar({ i, size = 44, className = '' }: { i: number; size?: number; className?: string }) {
  const a = AVATARES[i] ?? AVATARES[0]
  return (
    <span className={`pj-avatar ${className}`} style={{ width: size, height: size, fontSize: size * 0.58, background: a.color }} aria-hidden>
      {a.emoji}
    </span>
  )
}

/** Imagen del producto (public/precio/<id>.webp) o, si no existe, su emoji gigante sobre un sticker. */
export function ProductoArte({ id, emoji, size }: { id: string; emoji: string; size: number }) {
  const [ok, setOk] = useState(false)
  return (
    <div className="pj-arte" style={{ width: size, height: size }}>
      {!ok && <span className="pj-arte-emoji" style={{ fontSize: size * 0.56 }}>{emoji}</span>}
      <img key={id} src={`/precio/${id}.webp`} alt="" onLoad={() => setOk(true)} onError={() => setOk(false)} style={{ display: ok ? 'block' : 'none' }} />
    </div>
  )
}

/** Número que sube de 0 al valor (para el precio real). Con `ms` ≤ 0 muestra el valor de una. */
export function CuentaSoles({ valor, ms = 1000 }: { valor: number; ms?: number }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (ms <= 0) return
    const t0 = performance.now()
    const h = { raf: 0 }
    const frame = (t: number) => {
      const k = Math.min(1, (t - t0) / ms)
      const eased = 1 - (1 - k) ** 3
      setV(k >= 1 ? valor : Math.round(valor * eased))
      if (k < 1) h.raf = requestAnimationFrame(frame)
    }
    h.raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(h.raf)
  }, [valor, ms])
  return <>{soles(ms > 0 ? v : valor)}</>
}
