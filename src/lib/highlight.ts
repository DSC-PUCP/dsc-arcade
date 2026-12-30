import hljs from 'highlight.js/lib/common'

/** Resalta el código completo y lo devuelve como HTML (ya escapado) por línea. */
export function highlightLines(code: string, language: string): string[] {
  const open: string[] = []
  // ignoreIllegals: los snippets tienen errores de sintaxis a propósito
  return hljs.highlight(code, { language, ignoreIllegals: true }).value.split('\n').map((line) => {
    // Un comentario o string multilínea deja spans abiertos: se cierran aquí y se reabren en la siguiente
    const start = open.join('')
    for (const tag of line.match(/<span[^>]*>|<\/span>/g) ?? []) {
      if (tag === '</span>') open.pop()
      else open.push(tag)
    }
    return start + line + '</span>'.repeat(open.length)
  })
}
