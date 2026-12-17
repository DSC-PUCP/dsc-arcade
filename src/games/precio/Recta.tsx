import { useLayoutEffect, useRef, useState } from 'react'
import { AVATARES, soles, type FilaResultado, type Jugador } from './engine'
import { carriles, escala, etiquetaMarca } from './escala'

const FICHA = 206 // px de ancho de una ficha
const CARRIL = 72 // px entre carriles (la ficha mide ~62)
const BASE = 54 // px desde el borde inferior hasta el primer carril
const TECHO = 76 // px libres arriba del último carril (etiqueta del precio y coronas)
const ORILLA = 16 // px mínimos entre una ficha y el borde (la ganadora crece y lleva sello)

/**
 * Recta numérica de la revelación.
 * etapa 0–1: solo las apuestas (la escala no delata el precio) · 2: barrido del precio · 3+: veredicto.
 */
export function Recta({ filas, jugadores, precio, etapa }: { filas: FilaResultado[]; jugadores: Jugador[]; precio: number; etapa: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [ancho, setAncho] = useState(1100)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setAncho(e.contentRect.width || 1100))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const apuestas = filas.filter((f) => f.monto !== null)
  const conPrecio = etapa >= 2 || apuestas.length === 0
  const esc = escala(conPrecio ? [...apuestas.map((f) => f.monto!), precio] : apuestas.map((f) => f.monto!))
  const xs = apuestas.map((f) => esc.pos(f.monto!))
  const choques = carriles(xs, (FICHA + 6) / ancho, 4)
  // si nadie choca, zigzag para que parezcan banderitas y se lea mejor
  const lanes = Math.max(0, ...choques) === 0 && xs.length > 1 ? xs.map((_, i) => i % 2) : choques
  const alto = Math.max(280, BASE + (Math.max(0, ...lanes) + 1) * CARRIL + TECHO)
  const medio = (FICHA / 2 + ORILLA) / ancho
  const xp = esc.pos(precio)
  const nombre = new Map(jugadores.map((j) => [j.id, j]))
  const veredicto = etapa >= 3

  return (
    <div className={`pj-recta ${veredicto ? 'veredicto' : ''}`} ref={ref} style={{ height: alto }}>
      {veredicto && (
        <div className="pj-zona-pasada" style={{ left: `${xp * 100}%` }}>
          {1 - xp > 0.3 && <span>💥 zona de pasados</span>}
        </div>
      )}
      <div className="pj-eje" />
      {esc.marcas.map((m) => (
        <div key={`${esc.tipo}-${m}`} className="pj-marca" style={{ left: `${esc.pos(m) * 100}%` }}>
          <span>{etiquetaMarca(m)}</span>
        </div>
      ))}
      {apuestas.map((f, i) => {
        const j = nombre.get(f.id)
        const a = AVATARES[j?.avatar ?? 0]
        const x = xs[i]
        const cx = Math.min(1 - medio, Math.max(medio, x))
        const cls = veredicto ? (f.pasado ? 'over' : f.ganador ? 'win' : 'ok') : ''
        return (
          <div key={f.id}>
            <div className="pj-punto" style={{ left: `${x * 100}%`, background: a.color, animationDelay: `${i * 220}ms` }} />
            <div
              className={`pj-ficha ${cls} ${f.exacto && veredicto ? 'exacto' : ''}`}
              style={{ left: `${cx * 100}%`, bottom: BASE + lanes[i] * CARRIL, width: FICHA, animationDelay: `${i * 220}ms`, ['--tallo' as string]: `${BASE - 38 + lanes[i] * CARRIL}px` }}
            >
              {f.ganador && veredicto && <span className="pj-corona">👑</span>}
              <span className="pj-ficha-av" style={{ background: a.color }}>{a.emoji}</span>
              <span className="pj-ficha-txt">
                <b>{j?.nombre ?? '¿?'}</b>
                <span className="pj-ficha-monto">{soles(f.monto!)}</span>
              </span>
              {f.pasado && veredicto && <span className="pj-sello">¡TE PASASTE!</span>}
            </div>
          </div>
        )
      })}
      {conPrecio && etapa >= 2 && (
        <div className={`pj-bandera ${xp > 0.35 ? 'izq' : ''}`} style={{ left: `${xp * 100}%` }}>
          <span className="pj-bandera-tag">🏷️ {soles(precio)}</span>
        </div>
      )}
      {!apuestas.length && etapa < 2 && <div className="pj-recta-vacia">Nadie apostó… 😴</div>}
    </div>
  )
}
