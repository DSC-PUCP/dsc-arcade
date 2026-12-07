import type { Interrupcion as TInterrupcion } from '../tipos'
import { TimerBar } from '../../../components/TimerBar'

/** Notificación a pantalla completa: atender la emergencia o quedarse en la conversación. */
export function Interrupcion({ data, left, total, onAtender, onQuedarse }: { data: TInterrupcion; left: number; total: number; onAtender: () => void; onQuedarse: () => void }) {
  return (
    <div className="cat-int">
      <div className="cat-int-card card pop">
        <div className="cat-int-head shake">🚨 EMERGENCIA</div>
        <h2>{data.titulo}</h2>
        {data.detalle && <p>{data.detalle}</p>}
        <TimerBar left={left} total={total} />
        <div className="cat-int-btns">
          <button className="btn big coral" onClick={onAtender} autoFocus><span className="cat-num">1</span> Atender la emergencia</button>
          <button className="btn big white" onClick={onQuedarse}><span className="cat-num">2</span> Quedarme aquí</button>
        </div>
        <span className="muted">Si atiendes, dejas a quien te está hablando. Si te quedas, la emergencia empeora.</span>
      </div>
    </div>
  )
}

/** Emergencias que dejaste abiertas: clic para atenderlas ahora. */
export function Emergencias({ items, onAtender }: { items: { id: string; titulo: string; vence: number }[]; onAtender: (id: string) => void }) {
  if (!items.length) return null
  return (
    <div className="cat-emerg">
      {items.map((e) => (
        <button key={e.id} className="btn sm coral wiggle" onClick={() => onAtender(e.id)} title="Atender ahora (abandonas la conversación)">
          🚨 {e.titulo} · vence día {e.vence}
        </button>
      ))}
    </div>
  )
}
