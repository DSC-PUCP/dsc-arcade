import { useMemo } from 'react'
import type { PrizeCtx } from '../../../lib/prize'
import { Mascot } from '../../../components/Mascot'
import { CONTENIDO } from '../../../data/catering'
import { config } from '../../../lib/config'
import { calcularReporte, type Estado } from '../engine'

const CFG = config.games.catering

/** Pantalla final (versión simple; el reporte tipo periódico llega en la fase 4). */
export function Resultado({ estado, onAgain, onPrize }: { estado: Estado; onAgain: () => void; onPrize: (c: PrizeCtx) => void }) {
  const r = useMemo(() => calcularReporte(estado, CONTENIDO, CFG), [estado])
  return (
    <div className="center card pop" style={{ maxWidth: 820, margin: '0 auto' }}>
      <Mascot mood={r.rango.bugle} size={140} className="bounce" />
      <h2 style={{ fontSize: 48 }}>{r.rango.emoji} {r.rango.nombre}</h2>
      <p style={{ margin: 0 }}>{r.titular}</p>
      <span className="pill sun" style={{ fontSize: 28 }}>{r.puntaje} pts</span>
      <div className="row" style={{ justifyContent: 'center' }}>
        {r.premio && <button className="btn big sun" onClick={() => onPrize({ game: 'catering', gameLabel: '¿Y EL CATERING?', score: `${r.puntaje} pts` })}>🎡 Girar la ruleta</button>}
        <button className="btn white" onClick={onAgain}>Jugar otra vez</button>
      </div>
    </div>
  )
}
