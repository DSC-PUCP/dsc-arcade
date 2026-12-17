// Sonidos propios de la Batalla (explosión con ruido filtrado). Respetan el mute global de sfx.ts.
import { isMuted } from '../../lib/sfx'

let ctx: AudioContext | null = null
const ac = () => (ctx ??= new AudioContext())

function noise(dur: number, freq: number, vol: number, delay = 0) {
  if (isMuted()) return
  const c = ac()
  const t = c.currentTime + delay
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.setValueAtTime(freq, t)
  f.frequency.exponentialRampToValueAtTime(60, t + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(c.destination)
  src.start(t)
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, delay = 0, slide = 0) {
  if (isMuted()) return
  const c = ac()
  const t = c.currentTime + delay
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + dur)
}

export const son = {
  boom: () => { noise(0.6, 1800, 0.5); tone(110, 0.35, 'sine', 0.25, 0, -70) },
  splash: () => { noise(0.35, 4000, 0.12); tone(900, 0.18, 'sine', 0.04, 0, -500) },
  hundido: () => { noise(1, 900, 0.55); [392, 311, 233, 175].forEach((f, i) => tone(f, 0.25, 'sawtooth', 0.06, 0.15 + i * 0.12)) },
  silbido: () => tone(1400, 0.35, 'sine', 0.05, 0, -900),
  tap: () => tone(520, 0.06, 'triangle', 0.06),
  mira: () => { tone(880, 0.05, 'square', 0.04); tone(1320, 0.07, 'square', 0.04, 0.05) },
  /** Cuenta regresiva: 3, 2 (grave) y 1 (agudo). */
  tic: (ultimo = false) => tone(ultimo ? 1320 : 880, ultimo ? 0.16 : 0.09, 'square', 0.05),
}

/** Vibración en celulares (si el navegador la soporta). */
export function vibrar(p: number | number[]) {
  try { navigator.vibrate?.(p) } catch { /* sin vibración */ }
}
