// E2E de Precio Justo Tech: laptop + celulares en un mismo contexto (BroadcastChannel, ?rt=local).
// Uso: node e2e.mjs [baseUrl]
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
const require = createRequire('C:/Users/sebas/AppData/Local/Temp/claude/s/800286129686/scratchpad/pw/package.json')
const { chromium } = require('playwright-core')
const { PRODUCTOS } = await import(pathToFileURL('C:/Users/sebas/Documents/GitHub/dsc-arcade/src/data/precio/productos.ts').href)

const BASE = process.argv[2] ?? 'http://localhost:5174'
const OUT = 'C:/Users/sebas/AppData/Local/Temp/claude/s/800286129686/scratchpad/precio/shots'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const errors = []
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a)

const browser = await chromium.launch({ channel: 'msedge', headless: true })
const ctx = await browser.newContext()
const watch = (p, name) => {
  p.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`${name} console: ${m.text()}`) })
}

const laptop = await ctx.newPage()
await laptop.setViewportSize({ width: 1280, height: 800 })
watch(laptop, 'laptop')
await laptop.goto(`${BASE}/?rt=local`)
await laptop.getByText('Precio Justo Tech').first().click()
await laptop.waitForSelector('.pj-code')
const code = (await laptop.textContent('.pj-code')).trim()
log('sala', code)
await sleep(600)
await laptop.screenshot({ path: `${OUT}/01-lobby-vacio.png` })

const shot = (p, n) => p.screenshot({ path: `${OUT}/${n}.png` })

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

const names = ['Ana', 'Beto', 'Camucha', 'Dieguito']
const phones = []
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
await laptop.screenshot({ path: `${OUT}/04-lobby-jugadores.png` })
const trollChip = laptop.locator('.pj-jugador', { hasText: 'Trollazo' })
await trollChip.hover()
await trollChip.locator('.pj-kick').click()
await sleep(600)
await shot(troll, '05-cel-expulsado')
const kicked = await troll.isVisible('text=Te sacaron de la sala')
log('troll expulsado:', kicked)
if (!kicked) errors.push('troll no ve expulsión')
await troll.close()

// empezar con Enter
await laptop.mouse.click(5, 790)
await laptop.keyboard.press('Enter')
await laptop.waitForSelector('.pj-apuesta')
log('empezó')

async function precioActual() {
  const nombre = (await laptop.textContent('.pj-producto-nombre')).trim()
  const p = PRODUCTOS.find((x) => x.nombre === nombre)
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
}

let lateJoiner = null
const ROUNDS = 5
for (let r = 0; r < ROUNDS; r++) {
  await laptop.waitForSelector('.pj-apuesta', { timeout: 30000 })
  await sleep(400)
  const { nombre, precio, trampa } = await precioActual()
  log(`ronda ${r + 1}: ${nombre} = S/ ${precio}${trampa ? ' (trampa)' : ''}`)
  let plan
  if (r === 2) plan = [precio * 1.5 + 5, precio * 1.2 + 3, precio * 2 + 10, precio * 3 + 1] // todos se pasan
  else if (r === 1) plan = [precio * 0.99, precio * 0.6, precio * 1.4 + 1, null] // Dieguito no apuesta
  else plan = [precio * 0.99, precio * 0.6, precio * 1.4 + 1, Math.max(1, Math.round(precio * 0.2))]
  if (r === 0) await laptop.screenshot({ path: `${OUT}/06-apuesta-inicio.png` })
  if (r === 3 && !lateJoiner) {
    lateJoiner = await phone('Tardón')
    await join(lateJoiner, 'Tardón')
    await apostar(lateJoiner, precio * 0.8)
    await sleep(300)
    await laptop.screenshot({ path: `${OUT}/11-apuesta-tarde.png` })
    log('tardón entró y apostó')
  }

  for (let i = 0; i < phones.length; i++) {
    if (plan[i] === null) continue
    await apostar(phones[i], plan[i], i % 2 === 1)
    if (r === 0 && i === 0) await shot(phones[0], '07-cel-apuesta-enviada')
    if (r === 0 && i === 1) {
      await shot(laptop, '08-apuesta-algunos-listos')
    }
  }
  if (r === 0) {
    // celular con monto a medio escribir (screenshot del teclado)
  }
  if (r === 1) {
    // recarga de un celular que ya apostó: debe volver a ver su apuesta secreta
    await phones[1].reload()
    await phones[1].waitForSelector('.pjp-secreto', { timeout: 6000 }).then(
      async () => { log('recarga OK'); await shot(phones[1], '09-cel-recarga') },
      () => errors.push('recarga: no recuperó la apuesta'),
    )
    // Dieguito escribe pero no envía: screenshot del teclado
    await phones[3].waitForSelector('.pjp-teclado')
    await teclear(phones[3], 1234.5, false)
    await shot(phones[3], '10-cel-teclado')
  }
  // revelación
  await laptop.waitForSelector('.pj-rev', { timeout: 25000 })
  const t0 = Date.now()
  const at = async (ms, n) => { await sleep(Math.max(0, ms - (Date.now() - t0))); await laptop.screenshot({ path: `${OUT}/${n}.png` }) }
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
    await laptop.screenshot({ path: `${OUT}/r${r + 1}-saltado.png` })
    if (r === 1) await shot(phones[3], 'r2-cel-dieguito-sin-apuesta')
    if (r === 3) await shot(lateJoiner, 'r4-cel-tardon')
  }
  await laptop.waitForSelector('.pj-rev-foot .btn.big', { timeout: 15000 })
  if (r === 4) {
    // probar avance automático en la última ronda
    await laptop.waitForSelector('.pj-final', { timeout: 25000 })
  } else {
    await laptop.keyboard.press('Enter')
  }
}

await laptop.waitForSelector('.pj-final')
await sleep(1800)
await laptop.screenshot({ path: `${OUT}/20-final.png` })
for (const [i, p] of phones.entries()) await shot(p, `21-cel-final-${names[i]}`)
const winnerBtn = await laptop.locator('button:has-text("Girar la ruleta")').count()
log('botones de ruleta:', winnerBtn)

// otra partida: vuelve al lobby con los mismos jugadores
await laptop.click('button:has-text("Otra partida")')
await sleep(800)
const chips = await laptop.locator('.pj-jugador').count()
log('jugadores tras reiniciar:', chips)
await laptop.screenshot({ path: `${OUT}/22-lobby-otra.png` })
await shot(phones[0], '23-cel-otra')

console.log('\nERRORES:', errors.length ? errors.join('\n') : 'ninguno')
await browser.close()
