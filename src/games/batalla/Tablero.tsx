import type { CSSProperties } from 'react'
import type { TeamId } from './engine'
import { EQUIPOS } from '../../data/batalla/textos'
import { coord, iniciales, letra, type Mark } from './vista'

export interface ShipView { owner: string; name: string; cells: number[]; sunk: boolean }

const at = (size: number, cell: number): CSSProperties => ({
  left: `${((cell % size) / size) * 100}%`, top: `${(Math.floor(cell / size) / size) * 100}%`,
  width: `${100 / size}%`, height: `${100 / size}%`,
})

function shipBox(size: number, cells: number[]): CSSProperties {
  const rs = cells.map((c) => Math.floor(c / size)), cs = cells.map((c) => c % size)
  const r0 = Math.min(...rs), c0 = Math.min(...cs)
  const h = Math.max(...rs) - r0 + 1, w = Math.max(...cs) - c0 + 1
  return { left: `calc(${(c0 / size) * 100}% + 4px)`, top: `calc(${(r0 / size) * 100}% + 4px)`, width: `calc(${(w / size) * 100}% - 8px)`, height: `calc(${(h / size) * 100}% - 8px)` }
}

/**
 * Datacenter de un equipo: grilla con coordenadas, servidores (los que el llamador decida mostrar), disparos y miras.
 * `shots`: '.', 'o' (agua), 'x' (tocado). Interactivo si llega `onCell`.
 */
export function Tablero(props: {
  size: number
  team: TeamId
  shots: string
  ships: ShipView[]
  me?: string
  marks?: Mark[]
  preview?: number[] | null
  previewBad?: boolean
  fresh?: Set<number>
  onCell?: (cell: number) => void
  canTap?: (cell: number) => boolean
  className?: string
  style?: CSSProperties
  label?: 'name' | 'initials' | 'none'
}) {
  const { size, team, shots, ships, marks = [], fresh } = props
  const eq = EQUIPOS[team]
  const cells = Array.from({ length: size * size }, (_, i) => i)
  return (
    <div className={`bt-board team-${team} ${props.label === 'name' ? 'names' : ''} ${props.className ?? ''}`} style={{ ['--team' as string]: eq.color, ['--team-ink' as string]: eq.tinta, ['--team-soft' as string]: eq.suave, ['--n' as string]: size, ...props.style }}>
      <div className="bt-cols">{cells.slice(0, size).map((c) => <span key={c}>{letra(c)}</span>)}</div>
      <div className="bt-body">
        <div className="bt-rows">{cells.slice(0, size).map((r) => <span key={r}>{r + 1}</span>)}</div>
        <div className="bt-grid">
          {cells.map((c) => {
            const tappable = props.onCell && (props.canTap?.(c) ?? true)
            return props.onCell ? (
              <button key={c} className={`bt-cell ${tappable ? 'tap' : ''}`} disabled={!tappable} onClick={() => props.onCell!(c)} aria-label={coord(size, c)} />
            ) : (
              <div key={c} className="bt-cell" />
            )
          })}
          {ships.map((s) => (
            <div key={s.owner + s.cells.join()} style={shipBox(size, s.cells)}
              className={`bt-ship ${s.sunk ? 'sunk' : ''} ${s.owner && s.owner === props.me ? 'mine' : ''} ${s.owner ? '' : 'bot'} ${s.cells[1] - s.cells[0] === size ? 'v' : ''}`}>
              <span>{s.sunk ? '💀' : s.owner ? '🖥️' : '🤖'}</span>
              {props.label !== 'none' && <b>{props.label === 'initials' ? iniciales(s.name) : s.name}</b>}
            </div>
          ))}
          {props.preview && <div className={`bt-ship preview ${props.previewBad ? 'bad' : ''}`} style={shipBox(size, props.preview)}><span>🖥️</span></div>}
          {cells.map((c) =>
            shots[c] === 'x' ? (
              <div key={`h${c}`} className={`bt-mark hit ${fresh?.has(c) ? 'fresh' : ''}`} style={at(size, c)}><i>💥</i></div>
            ) : shots[c] === 'o' ? (
              <div key={`m${c}`} className={`bt-mark miss ${fresh?.has(c) ? 'fresh' : ''}`} style={at(size, c)}><i /></div>
            ) : null,
          )}
          {marks.map((m) => (
            <div key={`a${m.cell}${m.kind}${m.arm ? 'r' : ''}`} className={`bt-mark aim ${m.kind} ${m.cross ? 'cross' : ''} ${m.arm ? 'arm' : ''}`} style={at(size, m.cell)}>
              {!m.arm && <i>🎯</i>}
              {m.label && <b>{m.label}</b>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
