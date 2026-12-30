import { parseSnippet } from './parseSnippet'

/**
 * Snippets para el Debug Challenge: un archivo por snippet en `snippets/<nivel>/<nombre>.<ext>`.
 * La extensión define el lenguaje: sirve cualquiera que reconozca `highlight.js/lib/common` (cpp, ts, py, java, cs, go, rs, kt, sql, json, yaml…).
 * Nivel: 1 = muy fácil, 2 = fácil, 3 = medio.
 * Primera línea: comentario `why: explicación del bug`, con la sintaxis de comentario del lenguaje (en JSON, `//`). Luego una línea vacía y el código.
 * Evita errores simples de sintaxis (comillas, `;`, palabras mal escritas): el resaltado los delata. Mejor lógica, tipos o significado.
 * Marca la línea con el bug agregando "  @@" al final. Si el bug se puede señalar en varias (p. ej. el const y su reasignación), marca todas. La pista resalta una zona de ~3 líneas que la contiene.
 */
const files = import.meta.glob<string>('./snippets/*/*', { query: '?raw', import: 'default', eager: true })

export const SNIPPETS = Object.entries(files).map(([path, raw]) => parseSnippet(path, raw))
