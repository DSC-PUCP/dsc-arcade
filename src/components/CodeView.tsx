import { useMemo } from 'react'
import { highlightLines } from '../lib/highlight'

interface Props {
  lines: string[]
  language: string
  title: string
  onPick?: (lineNo: number) => void
  marks?: Record<number, 'hint' | 'correct' | 'wrong' | 'answer'>
}

export function CodeView({ lines, language, title, onPick, marks = {} }: Props) {
  const html = useMemo(() => highlightLines(lines.join('\n'), language), [lines, language])
  return (
    <div className={`code ${onPick ? 'clickable' : ''}`}>
      <div className="head">
        <i style={{ background: '#ff6b6b' }} /><i style={{ background: '#ffd23f' }} /><i style={{ background: '#7be36f' }} />
        <span style={{ marginLeft: 8 }}>{title}</span>
      </div>
      <div style={{ padding: '10px 0' }}>
        {html.map((l, idx) => {
          const n = idx + 1
          return (
            <div key={n} className={`line ${marks[n] ?? ''}`} onClick={() => onPick?.(n)}>
              <span className="n">{n}</span>
              <pre dangerouslySetInnerHTML={{ __html: l || ' ' }} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
