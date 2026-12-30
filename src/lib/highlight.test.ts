import assert from 'node:assert/strict'
import { test } from 'node:test'
import { highlightLines } from './highlight.ts'

test('cierra y reabre los spans de un comentario multilínea', () => {
  assert.deepEqual(highlightLines('/* a\n\nb */\nx', 'js'), [
    '<span class="hljs-comment">/* a</span>',
    '<span class="hljs-comment"></span>',
    '<span class="hljs-comment">b */</span>',
    'x',
  ])
})

test('escapa HTML y conserva las líneas vacías', () => {
  assert.deepEqual(highlightLines('a <b> c\n\nd', 'js').slice(1), ['', 'd'])
  assert.ok(!highlightLines('a <b> c', 'js')[0].includes('<b>'))
})
