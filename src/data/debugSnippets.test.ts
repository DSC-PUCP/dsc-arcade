import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { parseSnippet } from './parseSnippet.ts'

const DIR = new URL('./snippets/', import.meta.url)

test('todos los snippets son válidos, con ids únicos y los tres niveles cubiertos', () => {
  const snippets = readdirSync(DIR).flatMap((level) =>
    readdirSync(new URL(`${level}/`, DIR)).map((f) => parseSnippet(`${level}/${f}`, readFileSync(new URL(`${level}/${f}`, DIR), 'utf8'))),
  )
  assert.equal(new Set(snippets.map((s) => s.id)).size, snippets.length)
  assert.deepEqual([...new Set(snippets.map((s) => s.level))].sort(), [1, 2, 3])
})

test('acepta saltos de línea de Windows y líneas vacías en el código', () => {
  const s = parseSnippet('./snippets/2/x.py', '# why: porque sí\r\n\r\na = 1\r\n\r\nb = a  @@\r\n')
  assert.deepEqual(s, { id: 'x.py', ext: 'py', lang: 'Python', level: 2, why: 'porque sí', lines: ['a = 1', '', 'b = a'], bugs: [3] })
})

test('acepta otros lenguajes con su propia sintaxis de comentario', () => {
  const parse = (file: string, header: string) => parseSnippet(`1/${file}`, `${header}\n\nx  @@`)
  for (const [file, header, lang] of [
    ['x.cpp', '// why: porque sí', 'C++'],
    ['x.sql', '-- why: porque sí', 'SQL'],
    ['x.css', '/* why: porque sí */', 'CSS'],
    ['x.html', '<!-- why: porque sí -->', 'HTML, XML'],
  ]) {
    const s = parse(file, header)
    assert.deepEqual([s.lang, s.why], [lang, 'porque sí'])
  }
  assert.throws(() => parse('x.noexiste', '// why: porque sí'))
})

test('acepta varias líneas correctas y rechaza un snippet sin bug marcado', () => {
  assert.throws(() => parseSnippet('1/x.js', '// why: x\n\nlet a'))
  assert.deepEqual(parseSnippet('1/x.js', '// why: x\n\nlet a  @@\nlet b\nlet c  @@').bugs, [1, 3])
})
