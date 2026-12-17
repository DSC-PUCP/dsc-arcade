// E2E de Precio Justo Tech: una laptop y varios celulares en el mismo browser context
// (comparten el BroadcastChannel gracias a ?rt=local). Juega una partida completa de 5 rondas.
//
// Uso (desde la raíz del repo):
//   npx vite --port 5174 --strictPort            # en otra terminal
//   node scripts/e2e/precio-e2e.mjs [baseUrl]     # por defecto http://localhost:5174
//
// Variables de entorno (todas opcionales):
//   PW_DIR      carpeta donde está instalado playwright-core (la que contiene node_modules/playwright-core).
//               Si no se define, se usa require('playwright-core') normal.
//   PW_CHANNEL  navegador del sistema para Playwright (por defecto msedge; usa "chrome" o "" para el Chromium de Playwright).
//   SHOTS_DIR   carpeta de capturas (por defecto <tmp del sistema>/precio-shots).
//   HEADED=1    abre el navegador visible.
//
// Termina con código 1 si hubo errores de consola, `pageerror`, un paso falló o un chequeo no se cumplió.
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const require = createRequire(process.env.PW_DIR ? path.join(process.env.PW_DIR, 'noop.js') : import.meta.url)
const { chromium } = require('playwright-core')
const { PRODUCTOS } = await import(new URL('../../src/data/precio/productos.ts', import.meta.url).href)

const BASE = (process.argv[2] ?? 'http://localhost:5174').replace(/\/$/, '')
const OUT = process.env.SHOTS_DIR || path.join(os.tmpdir(), 'precio-shots')
const CHANNEL = process.env.PW_CHANNEL ?? 'msedge'
mkdirSync(OUT, { recursive: true })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const errors = []
const avisos = []
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a)
const fallo = (msg) => {
  errors.push(msg)
  log('❌', msg)
}

const browser = await chromium.launch({ ...(CHANNEL ? { channel: CHANNEL } : {}), headless: !process.env.HEADED })
const ctx = await browser.newContext()
const watch = (p, name) => {
  p.on('pageerror', (e) => fallo(`${name} pageerror: ${e.message}`))
  p.on('console', (m) => {
    if (m.type() === 'error') fallo(`${name} console: ${m.text()}`)
  })
}

/** Revisa la pantalla: scroll innecesario, desbordes horizontales y (en la laptop) texto de menos de 20 px. */
async function auditar(p, n, laptop) {
  const r = await p.evaluate((esLaptop) => {
    const doc = document.documentElement
    const out = { scrollY: doc.scrollHeight - innerHeight, scrollX: doc.scrollWidth - innerWidth, chicos: [], anchos: [] }
    if (out.scrollX > 1) {
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect()
        if (r.right > innerWidth + 1 && r.width > 0 && out.anchos.length < 4) out.anchos.push(`.${String(el.className).split(' ')[0] || el.tagName.toLowerCase()} (${Math.round(r.right)}px)`)
      }
    }
    if (!esLaptop) return out
    const root = document.querySelector('.main') ?? document.body
    const vistos = new Set()
    for (const el of root.querySelectorAll('*')) {
      const propio = [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())
      if (!propio) continue
      const cs = getComputedStyle(el)
      const rect = el.getBoundingClientRect()
      if (cs.visibility === 'hidden' || cs.opacity === '0' || rect.width === 0 || rect.height === 0) continue
      if (el.closest('[aria-hidden="true"]')) continue
      const px = parseFloat(cs.fontSize)
      if (px >= 20) continue
      const txt = el.textContent.trim().slice(0, 40)
      const k = `${el.className}|${px}`
      if (vistos.has(k)) continue
      vistos.add(k)
      out.chicos.push(`${px}px .${String(el.className).split(' ')[0] || el.tagName.toLowerCase()} "${txt}"`)
    }
    return out
  }, laptop)
  if (r.scrollY > 1) avisos.push(`${n}: scroll vertical de ${r.scrollY}px`)
  if (r.scrollX > 1) avisos.push(`${n}: desborde horizontal de ${r.scrollX}px: ${r.anchos.join(', ')}`)
  for (const c of r.chicos) avisos.push(`${n}: texto chico ${c}`)
}

const shot = async (p, n, { laptop = false } = {}) => {
  await p.screenshot({ path: path.join(OUT, `${n}.png`) })
  await auditar(p, n, laptop)
}
const shotL = (p, n) => shot(p, n, { laptop: true })

let laptop
let phones = []
let lateJoiner = null
const names = ['Ana', 'Beto', 'Camucha', 'Dieguito']

try {
  laptop = await ctx.newPage()
  await laptop.setViewportSize({ width: 1280, height: 800 })
  watch(laptop, 'laptop')
  await laptop.goto(`${BASE}/?rt=local`)
  await laptop.getByText('Precio Justo Tech').first().click()
  await laptop.waitForSelector('.pj-code')
  const code = (await laptop.textContent('.pj-code')).trim()
  log('sala', code)
  await sleep(600)
  await shotL(laptop, '01-lobby-vacio')

  async function phone(name) {
    const p = await ctx.newPage()
    await p.setViewportSize({ width: 390, height: 844 })
    watch(p, name)
    await p.goto(`${BASE}/play/precio/${code}?rt=local`)
    return p
  }
  async function join(p, name) {
    await p.waitForSelector('.pjp-input')
    await p.fill('.pjp-input', name)
    await p.click('button:has-text("¡Entrar!")')
    await p.waitForSelector('.pjp-yo', { timeout: 5000 })
  }

  for (const n of names) {
    const p = await phone(n)
    if (n === 'Ana') {
      await p.waitForSelector('.pjp-input')
      await p.fill('.pjp-input', 'Ana')
      await shot(p, '02-cel-nombre')
      await p.click('button:has-text("¡Entrar!")')
      await p.waitForSelector('.pjp-yo')
    } else await join(p, n)
    phones.push(p)
  }
  await sleep(500)
  await shot(phones[0], '03-cel-dentro')

  // troll: entra y lo expulsan
  const troll = await phone('troll')
  await join(troll, 'Trollazo')
  await sleep(400)
  await shotL(laptop, '04-lobby-jugadores')
  const trollChip = laptop.locator('.pj-jugador', { hasText: 'Trollazo' })
  await trollChip.hover()
  await trollChip.locator('.pj-kick').click()
  await sleep(600)
  await shot(troll, '05-cel-expulsado')
  const kicked = await troll.isVisible('text=Te sacaron de la sala')
  log('troll expulsado:', kicked)
  if (!kicked) fallo('el troll no ve la expulsión')
  if (await laptop.locator('.pj-jugador', { hasText: 'Trollazo' }).count()) fallo('el troll sigue en la sala')
  await troll.close()

  // empezar con Enter (sin foco en ningún botón)
  await laptop.mouse.click(5, 790)
  await laptop.keyboard.press('Enter')
  await laptop.waitForSelector('.pj-apuesta', { timeout: 5000 })
  log('empezó con Enter')

  const precioActual = async () => {
    const nombre = (await laptop.textContent('.pj-producto-nombre')).trim()
    const p = PRODUCTOS.find((x) => x.nombre === nombre)
    if (!p) throw new Error(`producto desconocido en pantalla: ${nombre}`)
    return { nombre, precio: p.precio, trampa: !!p.trampa }
  }
  async function teclear(p, monto, viaTeclado) {
    const s = String(Math.round(monto * 10) / 10)
    if (viaTeclado) {
      for (const ch of s) await p.keyboard.press(ch)
    } else {
      for (const ch of s) await p.click(`.pjp-tecla[aria-label="${ch}"]`)
    }
  }
  async function apostar(p, monto, viaTeclado = false) {
    await p.waitForSelector('.pjp-teclado', { timeout: 6000 })
    await teclear(p, monto, viaTeclado)
    await p.click('button:has-text("Apostar")')
    await p.waitForSelector('.pjp-secreto', { timeout: 4000 })
  }

  const ROUNDS = 5
  for (let r = 0; r < ROUNDS; r++) {
    await laptop.waitForSelector('.pj-apuesta', { timeout: 30000 })
    await sleep(400)
    const { nombre, precio, trampa } = await precioActual()
    log(`ronda ${r + 1}: ${nombre} = S/ ${precio}${trampa ? ' (trampa)' : ''}`)
    let plan
    if (r === 2) plan = [precio * 1.5 + 5, precio * 1.2 + 3, precio * 2 + 10, precio * 3 + 1] // todos se pasan
    else if (r === 4) plan = [precio * 0.9, precio * 0.91, precio * 0.92, precio * 0.93] // apiñadas: fichas en varios carriles
    else if (r === 1) plan = [precio * 0.99, precio * 0.6, precio * 1.4 + 1, null] // Dieguito no apuesta
    else plan = [precio * 0.99, precio * 0.6, precio * 1.4 + 1, Math.max(1, Math.round(precio * 0.2))]
    if (r === 0) {
      await shotL(laptop, '06-apuesta-inicio')
      await shot(phones[0], '06b-cel-teclado-vacio')
    }
    if (r === 3 && !lateJoiner) {
      lateJoiner = await phone('Tardón')
      await join(lateJoiner, 'Tardón')
      await apostar(lateJoiner, precio * 0.8)
      await sleep(300)
      await shotL(laptop, '11-apuesta-tarde')
      log('tardón entró y apostó')
    }

    for (let i = 0; i < phones.length; i++) {
      if (plan[i] === null) continue
      if (r === 0 && i === 0) {
        // Ana apuesta, se arrepiente y cambia su apuesta
        await apostar(phones[0], precio * 0.5)
        await sleep(500)
        await shot(phones[0], '07-cel-apuesta-enviada')
        await phones[0].click('button:has-text("Cambiar")')
        await phones[0].waitForSelector('.pjp-teclado')
        await teclear(phones[0], plan[0], false)
        await shot(phones[0], '07b-cel-cambiando')
        await phones[0].click('button:has-text("Apostar")')
        await phones[0].waitForSelector('.pjp-secreto', { timeout: 4000 })
        continue
      }
      await apostar(phones[i], plan[i], i % 2 === 1)
      if (r === 0 && i === 1) await shotL(laptop, '08-apuesta-algunos-listos')
    }
    if (r === 1) {
      // recarga de un celular que ya apostó: debe volver a ver su apuesta secreta
      await phones[1].reload()
      try {
        await phones[1].waitForSelector('.pjp-secreto', { timeout: 6000 })
        log('recarga OK')
        await shot(phones[1], '09-cel-recarga')
      } catch {
        fallo('recarga: el celular no recuperó su apuesta')
      }
      // Dieguito escribe pero no envía
      await phones[3].waitForSelector('.pjp-teclado')
      await teclear(phones[3], 1234.5, false)
      await shot(phones[3], '10-cel-teclado')
    }
    // revelación
    await laptop.waitForSelector('.pj-rev', { timeout: 25000 })
    const t0 = Date.now()
    const at = async (ms, n) => {
      await sleep(Math.max(0, ms - (Date.now() - t0)))
      await shotL(laptop, n)
    }
    if (r === 0 || r === 2) {
      await at(1500, `r${r + 1}-a-fichas`)
      await at(3500, `r${r + 1}-b-suspenso`)
      await at(5700, `r${r + 1}-c-barrido`)
      await at(7600, `r${r + 1}-d-veredicto`)
      await shot(phones[0], `r${r + 1}-cel-ana`)
      await shot(phones[2], `r${r + 1}-cel-camucha`)
      await at(9800, `r${r + 1}-e-puntos`)
    } else {
      await sleep(1200)
      await laptop.keyboard.press('Enter') // saltar animación
      await sleep(700)
      await shotL(laptop, `r${r + 1}-saltado`)
      if (r === 1) await shot(phones[3], 'r2-cel-dieguito-sin-apuesta')
      if (r === 3) {
        await shot(lateJoiner, 'r4-cel-tardon')
        // pausa del avance automático con la tecla P (y se quita con P)
        await laptop.waitForSelector('.pj-rev-foot .btn.big', { timeout: 5000 })
        await laptop.keyboard.press('p')
        await sleep(300)
        if (!(await laptop.locator('.pj-pausa.on').count())) fallo('la tecla P no pausó el avance automático')
        await shotL(laptop, 'r4-pausado')
        await laptop.keyboard.press('p')
        await sleep(300)
        if (await laptop.locator('.pj-pausa.on').count()) fallo('la tecla P no quitó la pausa')
      }
    }
    await laptop.waitForSelector('.pj-rev-foot .btn.big', { timeout: 15000 })
    if (r === 2) {
      const titular = await laptop.textContent('.pj-titular')
      if (!/Todos se pasaron/i.test(titular)) fallo(`ronda 3: se esperaba "todos se pasaron" y salió "${titular}"`)
    }
    if (r === 4) {
      await shotL(laptop, 'r5-apinadas')
      // avance automático en la última ronda: no se toca nada
      await laptop.waitForSelector('.pj-final', { timeout: 25000 })
      log('avance automático OK')
    } else {
      await laptop.keyboard.press('Enter')
    }
  }

  await laptop.waitForSelector('.pj-final')
  await sleep(1800)
  await shotL(laptop, '20-final')
  for (const [i, p] of phones.entries()) await shot(p, `21-cel-final-${names[i]}`)
  await shot(lateJoiner, '21-cel-final-Tardon')
  const ruleta = await laptop.locator('button:has-text("Girar la ruleta")').count()
  log('botones de ruleta:', ruleta)
  if (ruleta < 1) fallo('el podio no muestra el botón de ruleta')

  // otra partida: vuelve al lobby con los mismos jugadores
  await laptop.click('button:has-text("Otra partida")')
  await sleep(800)
  const chips = await laptop.locator('.pj-jugador').count()
  log('jugadores tras reiniciar:', chips)
  if (chips !== names.length + 1) fallo(`"Otra partida" dejó ${chips} jugadores (se esperaban ${names.length + 1})`)
  await shotL(laptop, '22-lobby-otra')
  await shot(phones[0], '23-cel-otra')

  // ---------- parte 2: 10 jugadores (sala llena), para ver que todo entre en 1280×800
  const nuevos = ['Maximiliano', 'Fer', 'Gabo', 'Hugo', 'Isabella']
  const sala = [...phones, lateJoiner]
  for (const n of nuevos) {
    const p = await phone(n)
    await join(p, n)
    sala.push(p)
  }
  const lleno = await phone('Juanito')
  try {
    await lleno.waitForSelector('text=Sala llena', { timeout: 6000 })
    await shot(lleno, '30b-cel-sala-llena')
  } catch {
    fallo('el jugador 11 no ve "Sala llena"')
  }
  await sleep(500)
  if ((await laptop.locator('.pj-jugador').count()) !== 10) fallo('no hay 10 jugadores en el lobby')
  await shotL(laptop, '30-lobby-10')
  await laptop.mouse.click(5, 790)
  await laptop.keyboard.press('Enter')
  await laptop.waitForSelector('.pj-apuesta', { timeout: 5000 })
  await sleep(400)
  const { precio: p10 } = await precioActual()
  for (const [i, p] of sala.entries()) {
    await apostar(p, p10 * (0.85 + i * 0.01))
    if (i === 4) await shotL(laptop, '31-apuesta-10')
  }
  await laptop.waitForSelector('.pj-rev', { timeout: 10000 })
  await sleep(1200)
  await laptop.keyboard.press('Enter')
  await laptop.waitForSelector('.pj-rev-foot .btn.big', { timeout: 5000 })
  await sleep(1200)
  await shotL(laptop, '32-rev-10')
  await shot(sala[9], '32b-cel-isabella')
  await laptop.keyboard.press('Enter')
  // el resto de rondas se cierran sin apuestas con el botón del host
  for (let r = 1; r < 5; r++) {
    await laptop.waitForSelector('.pj-apuesta', { timeout: 10000 })
    await laptop.click('button:has-text("Cerrar apuestas")')
    await laptop.waitForSelector('.pj-rev', { timeout: 5000 })
    await sleep(300)
    await laptop.keyboard.press('Enter')
    await laptop.waitForSelector('.pj-rev-foot .btn.big', { timeout: 5000 })
    if (r === 1) await shotL(laptop, '33-rev-10-nadie')
    await laptop.keyboard.press('Enter')
  }
  await laptop.waitForSelector('.pj-final', { timeout: 10000 })
  await sleep(1800)
  await shotL(laptop, '34-final-10')
  await shot(sala[5], '34b-cel-final-maximiliano')
  if ((await laptop.locator('button:has-text("Girar la ruleta")').count()) < 1) fallo('final con 10: falta el botón de ruleta')
  const foco = await laptop.evaluate(() => document.activeElement?.textContent ?? '')
  if (!/Girar la ruleta/.test(foco)) fallo(`final: el foco no quedó en la ruleta ("${foco}")`)
} catch (err) {
  fallo(`paso falló: ${err?.message ?? err}`)
  if (laptop) await laptop.screenshot({ path: path.join(OUT, 'ERROR-laptop.png') }).catch(() => {})
} finally {
  await browser.close()
}

console.log(`\nCapturas en: ${OUT}`)
console.log(`AVISOS (${avisos.length}):${avisos.length ? `\n  ${avisos.join('\n  ')}` : ' ninguno'}`)
console.log(`ERRORES (${errors.length}):${errors.length ? `\n  ${errors.join('\n  ')}` : ' ninguno'}`)
process.exitCode = errors.length ? 1 : 0
