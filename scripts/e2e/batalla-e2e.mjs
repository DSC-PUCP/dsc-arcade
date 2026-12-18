// E2E de "Batalla de Equipos": laptop (host) + celulares en un mismo browser context (BroadcastChannel, ?rt=local).
//
// Uso:
//   npx vite --port 5175 --strictPort            (en otra terminal)
//   PW_DIR=<carpeta con node_modules/playwright-core> node scripts/e2e/batalla-e2e.mjs [http://localhost:5175]
//
// Variables de entorno (todas opcionales):
//   PW_DIR      carpeta donde está instalado playwright-core (si no, se usa require('playwright-core') normal).
//   PW_CHANNEL  navegador del sistema: 'msedge' (por defecto), 'chrome', o '' para el Chromium de Playwright.
//   SHOTS_DIR   carpeta de capturas (por defecto <tmp>/batalla-shots).
//   HEADED=1    abre el navegador visible.
//
// Recorre una partida completa: lobby (⇄ mover, ✕ quitar, Enter), colocación (uno no coloca), preguntas con aciertos y
// fallos, ronda relámpago con cruz ⚡ (R3), música 🎵/🔕, animación de resolución (máscara, sacudida), un celular que recarga, uno que pierde la
// señal (📵 en la laptop), uno que entra tarde y adopta un servidor bot, final por flota hundida, 🔁 Revancha y una
// segunda partida cortada con 🏁 que termina en 🎡. Sale con código 1 si hubo errores de consola, pageerror o un paso falló.
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const req = process.env.PW_DIR ? createRequire(path.join(path.resolve(process.env.PW_DIR), 'package.json')) : createRequire(import.meta.url)
const { chromium } = req('playwright-core')
const { PREGUNTAS } = await import(new URL('../../src/data/batalla/preguntas.ts', import.meta.url).href)

const BASE = (process.argv[2] ?? 'http://localhost:5175').replace(/\/$/, '')
const OUT = process.env.SHOTS_DIR ?? path.join(os.tmpdir(), 'batalla-shots')
mkdirSync(OUT, { recursive: true })
const CHANNEL = process.env.PW_CHANNEL ?? 'msedge'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const t0 = Date.now()
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1).padStart(5)}s]`, ...a)
const errors = []
const fails = []
const check = (ok, msg) => { if (ok) log('  ✓', msg); else { fails.push(msg); log('  ✗', msg) } }

const browser = await chromium.launch({ ...(CHANNEL ? { channel: CHANNEL } : {}), headless: !process.env.HEADED, args: ['--autoplay-policy=no-user-gesture-required'] })
const ctx = await browser.newContext()
const watch = (p, name) => {
  p.on('pageerror', (e) => errors.push(`${name} pageerror: ${e.message}`))
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`${name} console: ${m.text()}`) })
}
// En headless solo la pestaña de adelante pinta a 60 fps (las de atrás van a ~1 fps y congelan animaciones):
// antes de tocar o fotografiar una página se la trae al frente.
let frontPage = null
const front = async (p) => { if (frontPage !== p) { await p.bringToFront(); frontPage = p } }
const shot = async (p, n, settle = 500) => {
  if (frontPage !== p) { await front(p); await sleep(settle) }
  await p.screenshot({ path: path.join(OUT, `${n}.png`) })
  log('  📸', n)
}
/** Página de la laptop, para la captura de emergencia si algo revienta. */
const laptopRef = { page: null }

try {
  await run()
} catch (e) {
  fails.push(`abortado: ${e.message.split('\n')[0]}`)
  log('💥', e.stack ?? e)
  try { await shot(laptopRef.page, '99-laptop-al-fallar') } catch { /* sin captura */ }
}

console.log(`\nCapturas: ${OUT}`)
console.log('ERRORES DE CONSOLA:', errors.length ? `\n  ${errors.join('\n  ')}` : 'ninguno')
console.log('PASOS FALLIDOS:', fails.length ? `\n  ${fails.join('\n  ')}` : 'ninguno')
await browser.close()
process.exit(errors.length || fails.length ? 1 : 0)

// ---------------------------------------------------------------------------

async function run() {
  // ---------- Laptop ----------
  const laptop = await ctx.newPage()
  laptopRef.page = laptop
  await laptop.setViewportSize({ width: 1280, height: 800 })
  watch(laptop, 'laptop')
  // Cuenta osciladores creados: la música crea varios por segundo; los efectos, unos pocos.
  await laptop.addInitScript(() => {
    window.__osc = 0
    const orig = AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator = function () { window.__osc++; return orig.call(this) }
  })
  await laptop.goto(`${BASE}/?rt=local`)
  await laptop.getByText('Batalla de Equipos').first().click()
  await laptop.waitForSelector('.bt-code b')
  const code = (await laptop.textContent('.bt-code b')).trim()
  log('sala', code)
  // Espía: otro BroadcastChannel en la misma página recibe cada `state` que difunde el host.
  await laptop.evaluate((c) => {
    const bc = new BroadcastChannel(`dsc-arcade:batalla:${c}`)
    bc.onmessage = (e) => { if (e.data?.type === 'state') window.__bt = e.data.data }
  }, code)
  const snap = () => laptop.evaluate(() => window.__bt ?? null)
  const waitPhase = async (ph, timeout = 30000) => {
    await laptop.waitForFunction((x) => window.__bt?.ph === x, ph, { timeout, polling: 50 })
    return snap()
  }
  const fits = (p) => p.evaluate(() => {
    const d = document.documentElement
    return { h: d.scrollHeight, w: d.scrollWidth, ih: innerHeight, iw: innerWidth }
  })
  const checkLaptopFits = async (what) => {
    const f = await fits(laptop)
    check(f.h <= f.ih + 1 && f.w <= f.iw + 1, `laptop sin scroll en ${what} (${f.w}×${f.h})`)
  }
  await sleep(500)
  await shot(laptop, '01-laptop-lobby-vacio')

  // ---------- Celulares ----------
  const phones = new Map()
  const phoneIds = new Map()
  async function openPhone(name, initId) {
    const p = await ctx.newPage()
    await p.setViewportSize({ width: 390, height: 844 })
    watch(p, name)
    if (initId) await p.addInitScript((id) => sessionStorage.setItem('dsc-arcade:client-id', id), initId)
    await p.goto(`${BASE}/play/batalla/${code}?rt=local`)
    frontPage = p
    phones.set(name, p)
    return p
  }
  async function joinAs(p, name, shotName) {
    await p.waitForSelector('#bt-name')
    await p.fill('#bt-name', name)
    if (shotName) await shot(p, shotName)
    await p.click('button:has-text("¡Entrar!")')
    await p.waitForSelector('.bt-phone-head', { timeout: 8000 })
    phoneIds.set(name, await p.evaluate(() => sessionStorage.getItem('dsc-arcade:client-id')))
  }
  const teamOfPhone = (p) => p.evaluate(() => document.querySelector('.bt-phone')?.classList.contains('A') ? 'A' : document.querySelector('.bt-phone')?.classList.contains('B') ? 'B' : null)
  const checkPhoneFits = async (p, what) => {
    const f = await fits(p)
    check(f.w <= f.iw + 1, `celular sin desborde horizontal en ${what} (${f.w}px)`)
    if (f.h > f.ih + 1) log(`  ⚠ celular con scroll vertical en ${what}: ${f.h}px`)
  }

  const names = ['Ana', 'Beto', 'Caro', 'Dani', 'Eli']
  for (const n of names) {
    const p = await openPhone(n)
    await joinAs(p, n, n === 'Ana' ? '02-cel-Ana-nombre' : undefined)
  }
  await sleep(400)
  await shot(phones.get('Ana'), '03-cel-Ana-lobby')
  await checkPhoneFits(phones.get('Ana'), 'lobby')

  // Troll entra y el facilitador lo saca con ✕: el latido del celular no debe volver a meterlo.
  const troll = await openPhone('Troll')
  await joinAs(troll, 'Troll')
  await sleep(300)
  await shot(laptop, '04-laptop-lobby-con-troll')
  await front(laptop)
  await laptop.locator('.bt-player', { hasText: 'Troll' }).locator('button[title="Quitar"]').click()
  await sleep(3500)
  check(await laptop.locator('.bt-player', { hasText: 'Troll' }).count() === 0, '✕ saca al troll y no vuelve solo')
  check(await troll.locator('.bt-reject', { hasText: 'sacó' }).count() === 1, 'el celular del troll ve que lo sacaron')
  await shot(troll, '05-cel-troll-sacado')
  await troll.close()
  phones.delete('Troll')

  // ⇄: Eli pasa de Claro a Oscuro.
  await front(laptop)
  await laptop.locator('.bt-player', { hasText: 'Eli' }).locator('button[title="Cambiar de equipo"]').click()
  await sleep(400)
  check(await laptop.locator('.bt-team-col.B .bt-player', { hasText: 'Eli' }).count() === 1, '⇄ mueve a Eli al equipo Oscuro')
  check(await teamOfPhone(phones.get('Eli')) === 'B', 'el celular de Eli ve su nuevo equipo')
  await shot(laptop, '06-laptop-lobby-listo')
  await checkLaptopFits('lobby')

  // Enter empieza (con el foco fuera de los botones).
  await front(laptop)
  await laptop.evaluate(() => document.activeElement?.blur())
  await laptop.keyboard.press('Enter')
  let s = await waitPhase('place')
  log('colocación')
  {
    const oscIn = async (ms) => { const a = await laptop.evaluate(() => window.__osc); await sleep(ms); return (await laptop.evaluate(() => window.__osc)) - a }
    const on = await oscIn(1500)
    check(on >= 10, `la música suena en la partida (${on} osciladores en 1,5 s)`)
    await front(laptop)
    await laptop.click('button[aria-label="Apagar música"]')
    await sleep(300)
    const off = await oscIn(1500)
    check(off <= 2, `🔕 apaga la música (${off} osciladores en 1,5 s)`)
    await laptop.click('button[aria-label="Prender música"]')
  }
  check(s.ps.length === 5, `5 jugadores en la partida (${s.ps.map((p) => `${p.n}:${p.t}`).join(' ')})`)

  // ---------- Colocación ----------
  const tapCell = async (p, c) => { await front(p); await p.click(`.bt-board .bt-cell[aria-label="${c}"]`, { timeout: 4000 }) }
  await tapCell(phones.get('Ana'), 'A1')
  await phones.get('Beto').click('button:has-text("Girar")')
  await tapCell(phones.get('Beto'), 'B2')
  await tapCell(phones.get('Dani'), 'D4')
  await sleep(400)
  await tapCell(phones.get('Eli'), 'C4') // choca con el de Dani → sacudida y error
  await sleep(150)
  check(await phones.get('Eli').locator('.bt-board.shake').count() === 1, 'colocar encima de un compañero sacude el tablero')
  await shot(phones.get('Eli'), '07-cel-Eli-choque')
  await tapCell(phones.get('Eli'), 'E6')
  await sleep(500)
  await shot(phones.get('Ana'), '08-cel-Ana-colocado')
  await shot(phones.get('Caro'), '08-cel-Caro-sin-colocar')
  await checkPhoneFits(phones.get('Ana'), 'colocación')
  await shot(laptop, '09-laptop-colocacion')
  await checkLaptopFits('colocación')
  // Caro nunca coloca. Enter salta.
  await front(laptop)
  await laptop.keyboard.press('Enter')
  s = await waitPhase('question')
  const fleet = (t) => s.sh[t].map(([o, n]) => `${n}${o ? '' : '🤖'}`)
  log('flotas', fleet('A').join(','), '|', fleet('B').join(','))
  check(s.sh.A.length === 4 && s.sh.B.length === 4, 'bots completan la flota a 4 servidores por equipo')
  check(s.sh.A.some(([o, n]) => o && n === 'Caro'), 'el servidor de Caro (no colocó) se puso al azar')
  check(s.sh.B.some(([, n, ...cells]) => n === 'Beto' && cells[1] - cells[0] === 6), 'Beto giró su servidor a vertical')

  // ---------- Rondas ----------
  const correctText = (snapQ) => PREGUNTAS.find((p) => p.id === snapQ.id).opts[0]
  async function answerOn(name, right) {
    const p = phones.get(name)
    const cur = await snap()
    const ok = cur.q.opts.indexOf(correctText(cur.q))
    const i = right ? ok : (ok + 1) % 4
    await front(p)
    await p.locator('.bt-phone-opt').nth(i).click({ timeout: 8000 })
  }
  const coord = (sz, c) => `${'ABCDEFGHIJ'[c % sz]}${Math.floor(c / sz) + 1}`
  /** Celdas sin disparar del datacenter de `t`: con servidor y sin servidor. */
  function freeCells(cur, t) {
    const st = cur.st[t]
    const ship = new Set(cur.sh[t].flatMap(([, , ...cells]) => cells))
    const all = [...Array(cur.sz * cur.sz).keys()].filter((c) => st[c] === '.')
    return { ship: all.filter((c) => ship.has(c)), water: all.filter((c) => !ship.has(c)) }
  }
  /** Cada jugador con bombas apunta: `plan[name]` = 'ship' | 'water' | 'mix'. */
  async function aimAll(plan) {
    const cur = await snap()
    const usedOn = { A: new Set(), B: new Set() }
    // Las miras que ya puso alguien (de llamadas anteriores) tampoco se repiten.
    for (const p of cur.ps) for (const c of cur.am[p.i] ?? []) usedOn[p.t === 'A' ? 'B' : 'A'].add(c)
    for (const [name, how] of Object.entries(plan)) {
      const me = cur.ps.find((p) => p.n === name)
      if (!me?.b) continue
      const enemy = me.t === 'A' ? 'B' : 'A'
      const used = usedOn[enemy]
      const free = freeCells(cur, enemy)
      const pickC = (kind) => (kind === 'ship' ? free.ship : free.water).find((c) => !used.has(c)) ?? [...free.ship, ...free.water].find((c) => !used.has(c))
      for (let k = 0; k < me.b; k++) {
        const kind = how === 'mix' ? (k === 0 ? 'water' : 'ship') : how
        const c = pickC(kind)
        if (c === undefined) break
        used.add(c)
        await tapCell(phones.get(name), coord(cur.sz, c))
        await sleep(120)
      }
    }
  }
  const laptopHits = () => laptop.locator('.bt-mark.hit').count()

  /** Resolución: comprueba la máscara de disparos, la sacudida y toma capturas en secuencia. */
  async function watchResolve(r, phoneName) {
    const before = await laptopHits()
    await front(laptop)
    await waitPhase('resolve', 25000)
    await laptop.waitForSelector('text=Ahí van las bombas', { timeout: 400 }).catch(() => null)
    const atStart = await laptopHits()
    check(atStart === before, `R${r}: al empezar la resolución los disparos nuevos siguen ocultos (${before} → ${atStart})`)
    const cur = await snap()
    let jolt = false, fresh = false, banner = false
    const t = Date.now()
    const plan = [[250, 'a'], [1300, 'b'], [2600, 'c']]
    for (const [ms, tag] of plan) {
      while (Date.now() - t < ms) {
        jolt ||= (await laptop.locator('.bt-jolt0, .bt-jolt1').count()) > 0
        fresh ||= (await laptop.locator('.bt-mark.fresh').count()) > 0
        banner ||= (await laptop.locator('.bt-boom-banner').count()) > 0
        await sleep(40)
      }
      if (r <= 2) await shot(laptop, `r${r}-resolucion-${tag}`)
      if (tag === 'b' && phoneName) await shot(phones.get(phoneName), `r${r}-cel-${phoneName}-resultado`)
    }
    if (r <= 2) await checkLaptopFits(`resolución R${r}`)
    const hitsComing = cur.ev.some((e) => e.cells.some((c) => c.hit))
    if (hitsComing) check(jolt, `R${r}: el tablero golpeado se sacude`)
    check(fresh && banner, `R${r}: las explosiones caen en secuencia con su cartel`)
    // Fin de ronda: resumen en los últimos 2 s de la resolución.
    if (cur.ph === 'resolve') {
      const fin = await laptop.waitForSelector('.bt-msg h2:has-text("Fin de la ronda")', { timeout: 20000 }).then(() => true).catch(() => false)
      const endNow = (await snap()).ph === 'end'
      if (!endNow) check(fin, `R${r}: aparece el resumen de fin de ronda`)
      if (fin && r <= 2) await shot(laptop, `r${r}-resolucion-d-fin-de-ronda`)
    }
    await laptop.waitForFunction(() => window.__bt?.ph !== 'resolve', null, { timeout: 20000, polling: 50 })
    const after = await laptopHits()
    if (hitsComing && (await snap()).ph !== 'end') check(after > before, `R${r}: al terminar se ven los impactos nuevos (${before} → ${after})`)
  }

  let late = false
  let relampagoShot = false
  let crossSeen = false
  for (let r = 1; r <= 7; r++) {
    s = await snap()
    if (s.ph === 'end') break
    if (s.ph !== 'question') s = await waitPhase('question', 30000)
    await laptop.waitForSelector('.bt-question h2')
    log(`ronda ${s.rd}: ${s.q.text}  → ${correctText(s.q)}`)

    if (r === 1) {
      await shot(laptop, 'r1-pregunta-a')
      await checkLaptopFits('pregunta')
      await shot(phones.get('Eli'), 'r1-cel-Eli-pregunta')
      await checkPhoneFits(phones.get('Eli'), 'pregunta')
      await answerOn('Ana', true)
      await sleep(250)
      await answerOn('Beto', true)
      await answerOn('Caro', true)
      await answerOn('Dani', false)
      await sleep(300)
      await shot(laptop, 'r1-pregunta-b-respondiendo')
      await shot(phones.get('Ana'), 'r1-cel-Ana-respondio')
      // Eli no responde: se espera el reloj (15 s). Captura cerca del final.
      await laptop.waitForFunction(() => window.__bt?.ph === 'question' && window.__bt.left < 2600, null, { timeout: 20000, polling: 100 })
      await sleep(400)
      await shot(laptop, 'r1-pregunta-c-ultimos-segundos')
    } else if (r === 2) {
      // Eli pierde la señal: deja de mandar mensajes.
      await phones.get('Eli').evaluate(() => { window.__pm = BroadcastChannel.prototype.postMessage; BroadcastChannel.prototype.postMessage = function () {} })
      // Dani recarga a mitad de partida y vuelve a su equipo.
      await front(phones.get('Dani'))
      await phones.get('Dani').reload()
      await phones.get('Dani').waitForSelector('.bt-phone-head', { timeout: 8000 })
      check((await phones.get('Dani').textContent('.bt-phone-me')).trim() === 'Dani' && await teamOfPhone(phones.get('Dani')) === 'B', 'Dani recarga y vuelve a Oscuro con su nombre')
      await phones.get('Dani').waitForSelector('.bt-phone-opt', { timeout: 5000 })
      await shot(phones.get('Dani'), 'r2-cel-Dani-tras-recargar')
      // Tardón entra a mitad de partida: va al equipo más chico y adopta un servidor bot.
      const tp = await openPhone('Tardón')
      await tp.waitForSelector('#bt-name')
      await shot(tp, 'r2-cel-Tardon-entrando')
      await joinAs(tp, 'Tardón')
      late = true
      const cur = await snap()
      const ttTeam = await teamOfPhone(tp)
      check(ttTeam === 'A', `Tardón entra al equipo más chico (${ttTeam})`)
      check(cur.sh.A.some(([o, n]) => o && n === 'Tardón'), 'Tardón adopta un servidor bot de su equipo')
      await answerOn('Ana', true)
      await answerOn('Caro', true)
      await answerOn('Tardón', true)
      await answerOn('Beto', false)
      await answerOn('Dani', true)
      await shot(tp, 'r2-cel-Tardon-respondio')
      // La pregunta cierra sola cuando Eli pasa a desconectado (8 s sin señal).
      await waitPhase('reveal', 20000)
      await laptop.waitForSelector('.bt-off', { timeout: 3000 }).catch(() => null)
      check((await laptop.locator('.bt-off', { hasText: 'Eli' }).count()) === 1, 'la laptop marca a Eli sin señal 📵')
      await shot(laptop, 'r2-revelacion-eli-sin-senal')
      await phones.get('Eli').evaluate(() => { BroadcastChannel.prototype.postMessage = window.__pm })
    } else {
      if (s.xr) {
        check(await laptop.locator('.bt-relampago').count() === 1, `R${s.rd}: la laptop anuncia la ronda relámpago ⚡`)
        if (!relampagoShot) { await shot(laptop, `r${r}-pregunta-relampago`); await shot(phones.get('Ana'), `r${r}-cel-Ana-relampago`); relampagoShot = true }
      }
      // Rondas siguientes: Claro acierta todo, Oscuro falla.
      for (const [n, p] of phones) if (p && n !== 'Troll') await answerOn(n, ['Ana', 'Caro', 'Tardón'].includes(n)).catch(() => {})
    }

    // ---------- Revelación ----------
    s = await snap()
    if (s.ph === 'question') s = await waitPhase('reveal', 20000)
    const crossName = s.cross.map((id) => s.ps.find((p) => p.i === id)?.n)
    log('  cruz para', crossName.join(', ') || 'nadie', '· bombas', s.ps.map((p) => `${p.n}:${p.b}`).join(' '))
    if (s.xr) {
      crossSeen = true
      check(crossName.includes('Ana'), `R${s.rd} relámpago: la más rápida de Claro (Ana) recibe la bomba en cruz ⚡`)
    } else check(crossName.length === 0, `R${s.rd}: sin cruz fuera de las rondas relámpago`)
    if (r === 1) {
      await laptop.waitForSelector('.bt-reveal-teams')
      await sleep(500)
      await shot(laptop, 'r1-revelacion')
      await checkLaptopFits('revelación')
      await shot(phones.get('Ana'), 'r1-cel-Ana-revelacion')
      await shot(phones.get('Dani'), 'r1-cel-Dani-fallo')
      await shot(phones.get('Eli'), 'r1-cel-Eli-sin-respuesta')
    }

    // ---------- Bombardeo ----------
    s = await waitPhase('bomb', 15000)
    await laptop.waitForSelector('.bt-msg h2:has-text("BOMBARDEAR")')
    // En la R2 Claro tira al agua para que la partida llegue a la ronda relámpago (R3).
    const planA = r === 1 ? { Ana: 'ship', Caro: 'mix' } : r === 2 ? { Ana: 'water', Caro: 'water', Tardón: 'water' } : { Ana: 'ship', Caro: 'ship', Tardón: 'ship' }
    const planB = r === 1 ? { Beto: 'ship' } : { Beto: 'water', Dani: 'water', Eli: 'water' }
    if (r === 1) {
      await shot(phones.get('Eli'), 'r1-cel-Eli-sin-bombas')
      check(await phones.get('Eli').locator('.bt-cell.tap').count() === 0, 'sin bombas no se puede tocar el tablero rival')
    }
    if (r === 1) {
      // Ana apunta primero; las capturas van antes de que apunte el último (si no, el bombardeo cierra al toque).
      await aimAll({ Ana: planA.Ana })
      await sleep(250)
      await shot(phones.get('Ana'), 'r1-cel-Ana-bombardeo')
      await checkPhoneFits(phones.get('Ana'), 'bombardeo')
      await aimAll({ Beto: planB.Beto })
      await sleep(250)
      await shot(laptop, 'r1-bombardeo-miras')
      await checkLaptopFits('bombardeo')
      await aimAll({ Caro: planA.Caro })
    } else {
      await aimAll({ ...planA, ...planB })
    }

    // ---------- Resolución ----------
    await watchResolve(r, r === 1 ? 'Ana' : r === 2 ? 'Tardón' : undefined)
    s = await snap()
    if (s.ph === 'end') break
  }
  check(late, 'hubo un jugador que entró tarde')
  check(crossSeen, 'hubo una ronda relámpago con bomba en cruz')

  // ---------- Final ----------
  s = await waitPhase('end', 60000)
  await laptop.waitForSelector('.bt-final-card')
  log('final', s.res.winner, s.res.reason, `${s.res.score.A}–${s.res.score.B}`)
  check(s.res.winner === 'A' && s.res.reason === 'flota', `gana Modo Claro por flota hundida (${s.res.winner}/${s.res.reason})`)
  await sleep(1800)
  await shot(laptop, '30-laptop-final')
  await checkLaptopFits('final')
  check(await laptop.locator('button:has-text("Girar la ruleta")').count() === 1, 'hay botón 🎡 Girar la ruleta')
  check(await laptop.locator('.bt-mvp').count() === 1, 'se muestra el MVP')
  for (const n of ['Ana', 'Beto', 'Tardón']) {
    await phones.get(n).waitForSelector('.bt-phone-end')
    await shot(phones.get(n), `31-cel-${n}-final`)
  }
  await checkPhoneFits(phones.get('Ana'), 'final')

  // ---------- Revancha ----------
  await front(laptop)
  await laptop.click('button:has-text("Revancha")')
  await waitPhase('lobby', 5000)
  await sleep(600)
  const lobbyNames = await laptop.locator('.bt-player:not(.empty) .grow').allTextContents()
  check(lobbyNames.length === 6, `🔁 Revancha vuelve al lobby con los 6 jugadores (${lobbyNames.join(', ').replace(/📵/g, '')})`)
  await shot(laptop, '32-laptop-revancha-lobby')
  await shot(phones.get('Ana'), '33-cel-Ana-revancha')

  // ---------- Segunda partida: todo con mouse y 🏁 ----------
  await front(laptop)
  await laptop.click('button:has-text("Empezar")')
  await waitPhase('place', 5000)
  await laptop.click('button:has-text("Saltar")')
  s = await waitPhase('question', 5000)
  await answerOn('Ana', true)
  await answerOn('Beto', true)
  await front(laptop)
  await laptop.click('button:has-text("Terminar")')
  s = await waitPhase('end', 5000)
  log('final 2', s.res.winner, s.res.reason)
  await sleep(900)
  await shot(laptop, '34-laptop-final-terminar')
  await front(laptop)
  await laptop.click('button:has-text("Girar la ruleta")')
  await laptop.waitForSelector('text=ganó un giro en Batalla de Equipos', { timeout: 5000 })
  check(true, '🎡 lleva a la ruleta con el equipo y el juego')
  await shot(laptop, '35-laptop-ruleta')
  await sleep(500)
}
