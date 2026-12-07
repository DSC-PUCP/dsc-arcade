/** Calendario de 14 días que se van tachando + contador "FALTAN N DÍAS". */
export function Calendario({ dia, dias }: { dia: number; dias: number }) {
  const faltan = dias - dia + 1
  const panico = faltan <= 3
  return (
    <div className="cat-cal">
      <div className="cat-cal-dias">
        {Array.from({ length: dias }, (_, i) => (
          <span key={i} className={i + 1 < dia ? 'tachado' : i + 1 === dia ? 'hoy' : ''}>{i + 1 < dia ? '✕' : i + 1}</span>
        ))}
        <span className="evento" title="Día de la hackathon">🏁</span>
      </div>
      <span key={faltan} className={`pill cat-faltan pop ${panico ? 'coral shake' : 'sun'}`}>
        {faltan === 1 ? '¡ES MAÑANA!' : `FALTAN ${faltan} DÍAS`}
      </span>
    </div>
  )
}
