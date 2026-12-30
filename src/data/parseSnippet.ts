const LANGS = { py: 'Python', js: 'JavaScript', java: 'Java', c: 'C' } as const

export interface Snippet {
  id: string
  lang: (typeof LANGS)[keyof typeof LANGS]
  level: 1 | 2 | 3
  why: string
  lines: string[]
  bug: number
}

/** Convierte un archivo `<nivel>/<nombre>.<ext>` en snippet. El formato está en debugSnippets.ts. */
export function parseSnippet(path: string, raw: string): Snippet {
  const [, level, id, ext] = path.match(/([123])\/([^/]+\.(py|js|java|c))$/) ?? []
  const [header, ...code] = raw.replaceAll('\r\n', '\n').trimEnd().split('\n\n')
  const why = header.match(/^(?:#|\/\/) why: (.+)$/m)?.[1]
  const marked = code.join('\n\n').split('\n')
  const bugs = marked.flatMap((l, i) => (l.trimEnd().endsWith('@@') ? [i + 1] : []))
  if (!id || !why || bugs.length !== 1) throw new Error(`Snippet inválido: ${path} (revisa carpeta, extensión, "why:" y que haya un solo @@)`)
  return {
    id,
    lang: LANGS[ext as keyof typeof LANGS],
    level: Number(level) as Snippet['level'],
    why,
    lines: marked.map((l) => l.replace(/\s*@@\s*$/, '')),
    bug: bugs[0],
  }
}
