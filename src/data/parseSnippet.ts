import hljs from 'highlight.js/lib/common'

export interface Snippet {
  id: string
  ext: string
  lang: string
  level: 1 | 2 | 3
  why: string
  lines: string[]
  /** Líneas correctas: casi siempre una, o varias si el bug se puede señalar en cualquiera. */
  bugs: number[]
}

/** Convierte un archivo `<nivel>/<nombre>.<ext>` en snippet. El formato está en debugSnippets.ts. */
export function parseSnippet(path: string, raw: string): Snippet {
  const [, level, id, ext] = path.match(/([123])\/([^/]+\.(\w+))$/) ?? []
  const lang = ext && hljs.getLanguage(ext)?.name
  const [header, ...code] = raw.replaceAll('\r\n', '\n').trimEnd().split('\n\n')
  const why = header.match(/^\W+ why: (.+?)(?: \*\/| -->)?$/m)?.[1]
  const marked = code.join('\n\n').split('\n')
  const bugs = marked.flatMap((l, i) => (l.trimEnd().endsWith('@@') ? [i + 1] : []))
  if (!id || !lang || !why || !bugs.length) throw new Error(`Snippet inválido: ${path} (revisa carpeta, extensión, "why:" y que haya al menos un @@)`)
  return {
    id,
    ext,
    lang,
    level: Number(level) as Snippet['level'],
    why,
    lines: marked.map((l) => l.replace(/\s*@@\s*$/, '')),
    bugs,
  }
}
