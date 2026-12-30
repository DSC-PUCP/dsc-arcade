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
  assert.deepEqual(s, { id: 'x.py', lang: 'Python', level: 2, why: 'porque sí', lines: ['a = 1', '', 'b = a'], bug: 3 })
})

test('rechaza un snippet sin bug marcado o con dos', () => {
  assert.throws(() => parseSnippet('1/x.js', '// why: x\n\nlet a'))
  assert.throws(() => parseSnippet('1/x.js', '// why: x\n\nlet a  @@\nlet b  @@'))
})
