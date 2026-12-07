import { useEffect, useMemo, useState } from 'react'
import type { PrizeCtx } from '../../../lib/prize'
import { Mascot } from '../../../components/Mascot'
import { CONTENIDO } from '../../../data/catering'
import { JUNTA } from '../../../data/catering/personajes'
import { party } from '../../../lib/fx'
import { sfx } from '../../../lib/sfx'
import { emitBugle } from '../../../lib/bugle/bus'
import { calcularReporte, type Estado, type Reporte } from '../engine'
import type { ConfigCatering } from '../tipos'
import { DiaEvento } from './DiaEvento'

const ICONO = { ok: '✅', meh: '⚠️', mal: '❌' } as const
const fechaHoy = () => new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })

/** Día del evento (4 s) y luego el reporte tipo periódico estudiantil. */
export function Resultado({ estado, cfg, onAgain, onPrize }: { estado: Estado; cfg: ConfigCatering; onAgain: () => void; onPrize: (c: PrizeCtx) => void }) {
  const r = useMemo(() => calcularReporte(estado, CONTENIDO, cfg), [estado, cfg])
  const [verReporte, setVerReporte] = useState(false)

  useEffect(() => {
    emitBugle({ type: 'catering', puntaje: r.puntaje, rango: r.rango.nombre, titular: r.titular, momento: r.momento, premio: r.premio })
  }, [r])

  if (!verReporte) return <DiaEvento r={r} onDone={() => setVerReporte(true)} />
  return <Periodico r={r} minimo={cfg.prizeMinScore} largo={cfg.gameSeconds >= 120} onAgain={onAgain} onPrize={onPrize} />
}

function Periodico({ r, minimo, largo, onAgain, onPrize }: { r: Reporte; minimo: number; largo: boolean; onAgain: () => void; onPrize: (c: PrizeCtx) => void }) {
  useEffect(() => {
    if (r.premio) {
      sfx.win()
      party()
    } else sfx.lose()
  }, [r.premio])

  const extras = [
    r.paseos > 0 && `🚶 Paseado por Cawama: ${r.paseos} ${r.paseos === 1 ? 'vez' : 'veces'}`,
    r.correos > 0 && `✉️ Correos sin respuesta: ${r.correos}`,
    r.desglose.abandonos > 0 && `👻 Personas que dejaste hablando solas: ${r.desglose.abandonos}`,
  ].filter(Boolean) as string[]

  return (
    <div className="cat-diario card pop">
      <header className="cat-diario-head">
        <span>EL PUNTO PUCP</span>
        <small>EDICIÓN ESPECIAL · {fechaHoy()}</small>
      </header>
      <h1 className={`cat-titular ${r.secreto ? 'secreto' : ''}`}>{r.titular}</h1>
      <p className="cat-bajada">📍 {r.lugar} · 👥 {r.asistentes} asistentes · ✨ Aura farmeada: +{r.aura}</p>

      <div className="cat-diario-cols">
        <section>
          <ul className="cat-pilares">
            {r.pilares.map((p) => (
              <li key={p.pilar} className={p.estado}>
                <span className="ico">{ICONO[p.estado]}</span>
                <b>{p.emoji} {p.nombre}</b>
                <span className="val">{p.valor}</span>
                <span className="frase">{p.frase}</span>
              </li>
            ))}
          </ul>
          <div className="cat-momento">
            <b>📸 Momento de la semana</b>
            <p>{r.momento}</p>
          </div>
          {extras.length > 0 && <div className="row" style={{ gap: 8 }}>{extras.map((x) => <span key={x} className="pill">{x}</span>)}</div>}
        </section>

        <aside className="center cat-puntaje">
          <Mascot mood={r.rango.bugle} size={120} className="bounce" />
          <div className="cat-rango">{r.rango.emoji} {r.rango.nombre}</div>
          <p style={{ margin: 0 }}>“{r.rango.frase}”</p>
          <span className="pill sun" style={{ fontSize: 36 }}>{r.puntaje} pts</span>
          <small className="muted">
            Base {r.desglose.base} + asistencia {r.desglose.asistencia} + aura {r.desglose.aura}
            {r.desglose.abandonos ? ` − abandonos ${r.desglose.abandonos * 20}` : ''}
            {r.desglose.caos ? ` + caos ${r.desglose.caos}` : ''}
            {r.desglose.pasillo ? ' · ×0,8 pasillo' : ''}
            {r.desglose.reja ? ' · −50 reja' : ''}
          </small>
          {r.premio ? (
            <button className="btn big sun" autoFocus onClick={() => onPrize({ game: 'catering', gameLabel: '¿Y EL CATERING?', score: `${r.puntaje} pts${largo ? ' (2 min)' : ''}` })}>🎡 Girar la ruleta</button>
          ) : (
            <span className="muted">Necesitas {minimo} pts para la ruleta.<br />{JUNTA.vice}: “¿otra vuelta?”</span>
          )}
          <button className="btn white" autoFocus={!r.premio} onClick={onAgain}>Organizar otra 🔁</button>
        </aside>
      </div>
    </div>
  )
}
