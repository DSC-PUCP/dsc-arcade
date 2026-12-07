import { useEffect, useRef } from 'react'
import { Fondo } from './Escena'
import type { Reporte } from '../engine'

const SEGUNDOS = 4

/** Animación de 4 s del día del evento: muestra lo que lograste antes del reporte. */
export function DiaEvento({ r, onDone }: { r: Reporte; onDone: () => void }) {
  // Ref: el padre se vuelve a renderizar (p. ej. el hub rota frases) y no queremos reiniciar el temporizador.
  const done = useRef(onDone)
  useEffect(() => { done.current = onDone })
  useEffect(() => {
    const id = window.setTimeout(() => done.current(), SEGUNDOS * 1000)
    const k = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') done.current() }
    window.addEventListener('keydown', k)
    return () => { clearTimeout(id); window.removeEventListener('keydown', k) }
  }, [])

  const v = Object.fromEntries(r.pilares.map((p) => [p.pilar, p.valor]))
  const loc = r.secreto === 'cawama' ? 'auditorio_feci' : r.desglose.pasillo ? 'pasillo' : r.lugar === 'Pabellón V' ? 'pabellon_v' : 'campus'
  const comida = v.catering >= 60 ? '🍕🍕🥤🍰🍕' : v.catering >= 30 ? '🍞🍞🥤' : '🥨'
  const premio = v.premio >= 60 ? '🏆' : v.premio >= 30 ? '🥈' : '🔑'
  const gente = Math.max(1, Math.min(24, Math.round(r.asistentes / 10)))
  const sponsor = v.sponsors >= 50 ? 'SPONSOR OFICIAL ⭐' : v.sponsors >= 25 ? 'Auspicia: un sponsor' : 'Auspicia: tu tío ❤️'

  return (
    <div className="cat-dia" onClick={onDone}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2 className="pop" style={{ fontSize: 50 }}>🏁 ¡DÍA DE LA HACKATHON!</h2>
        <span className="muted">Enter para saltar</span>
      </div>
      <Fondo id={loc} className="cat-dia-escena">
        <div className="cat-dia-banner pop" style={{ animationDelay: '300ms' }}>{sponsor}</div>
        <div className="cat-dia-gente">
          {Array.from({ length: gente }, (_, i) => (
            <span key={i} className="pop" style={{ animationDelay: `${600 + i * 70}ms` }}>{['🧑‍💻', '👩‍💻', '👨‍💻', '🧑‍🎓'][i % 4]}</span>
          ))}
        </div>
        <div className="cat-dia-mesa pop" style={{ animationDelay: '1500ms' }}>
          <span>{comida}</span>
          <small>catering</small>
        </div>
        <div className="cat-dia-premio pop" style={{ animationDelay: '2200ms' }}>{premio}</div>
        {r.desglose.reja && <div className="cat-dia-reja pop" style={{ animationDelay: '2600ms' }}>🚧 El sponsor, detrás de la reja</div>}
      </Fondo>
      <div className="cat-dia-barra"><div style={{ animationDuration: `${SEGUNDOS}s` }} /></div>
    </div>
  )
}
