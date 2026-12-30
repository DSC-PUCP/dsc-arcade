import { parseSnippet } from './parseSnippet'

/**
 * Snippets para el Debug Challenge: un archivo por snippet en `snippets/<nivel>/<nombre>.<py|js|java|c>`.
 * Nivel: 1 = muy fácil, 2 = fácil, 3 = medio.
 * Primera línea: comentario `why: explicación del bug`. Luego una línea vacía y el código.
 * Marca la línea con el bug agregando "  @@" al final. La pista resalta una zona de ~3 líneas que la contiene.
 */
const files = import.meta.glob<string>('./snippets/*/*', { query: '?raw', import: 'default', eager: true })

export const SNIPPETS = Object.entries(files).map(([path, raw]) => parseSnippet(path, raw))
