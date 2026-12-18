// Música de fondo de "Batalla de Equipos": loop épico de acción sintetizado con Web Audio.
// Es 100 % propio (no usa archivos ni samples de terceros), así que es libre de usar y funciona offline.
// Re menor, 126 BPM, 8 compases: Rem – Sib – Fa – Do – Rem – Sib – Solm – La.
// Capas: ostinato de cuerdas en semicorcheas, bajo, colchón de metales, tambores tipo taiko, palmas y,
// una vuelta sí y otra no, una melodía heroica. Volumen tenue: va de fondo, debajo de los efectos.
// Respeta el botón general de Silenciar (isMuted) en cada nota.
import { isMuted } from '../../lib/sfx'

const BPM = 126
const VOL = 0.035
const PASOS = 128 // 8 compases × 16 semicorcheas

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

/** Por compás: bajo y tríada (MIDI). */
const ACORDES: { bajo: number; triada: [number, number, number] }[] = [
  { bajo: 38, triada: [62, 65, 69] }, // Rem
  { bajo: 34, triada: [58, 62, 65] }, // Sib
  { bajo: 41, triada: [60, 65, 69] }, // Fa
  { bajo: 36, triada: [60, 64, 67] }, // Do
  { bajo: 38, triada: [62, 65, 69] }, // Rem
  { bajo: 34, triada: [58, 62, 65] }, // Sib
  { bajo: 43, triada: [58, 62, 67] }, // Solm
  { bajo: 45, triada: [57, 61, 64] }, // La (tensión → vuelve a Rem)
]
/** Ostinato: índice en [raíz, tercera, quinta, raíz+12] por semicorchea. */
const OSTINATO = [0, 0, 3, 0, 0, 0, 2, 0, 0, 0, 3, 0, 2, 0, 1, 0]
/** Taiko: semicorcheas con golpe (y cuáles van acentuadas). */
const TAIKO = new Set([0, 3, 6, 8, 10, 11, 14])
const TAIKO_FUERTE = new Set([0, 8])
/** Melodía heroica: [paso, nota MIDI, duración en semicorcheas]. */
const MELODIA: [number, number, number][] = [
  [0, 69, 8], [8, 74, 8],
  [16, 77, 8], [24, 74, 4], [28, 72, 4],
  [32, 72, 8], [40, 69, 8],
  [48, 67, 8], [56, 72, 8],
  [64, 74, 12], [76, 76, 4],
  [80, 77, 8], [88, 74, 8],
  [96, 74, 8], [104, 70, 8],
  [112, 73, 16],
]

class MusicaEpica {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private ruido: AudioBuffer | null = null
  private timer: number | null = null
  private paso = 0
  private vuelta = 0
  private proxima = 0
  private intensa = false

  start() {
    if (this.timer !== null) return
    try {
      this.ctx ??= new AudioContext()
    } catch {
      return // sin Web Audio: el juego sigue sin música
    }
    const ctx = this.ctx
    if (ctx.state === 'suspended') void ctx.resume()
    this.master ??= ctx.createGain()
    this.master.gain.value = VOL
    this.master.connect(ctx.destination)
    if (!this.ruido) {
      const len = Math.floor(ctx.sampleRate * 0.4)
      this.ruido = ctx.createBuffer(1, len, ctx.sampleRate)
      const d = this.ruido.getChannelData(0)
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
    }
    this.paso = 0
    this.vuelta = 0
    this.proxima = ctx.currentTime + 0.08
    this.timer = window.setInterval(() => this.programar(), 50)
  }

  stop() {
    if (this.timer !== null) clearInterval(this.timer)
    this.timer = null
    this.master?.disconnect()
  }

  /** Más percusión mientras caen las bombas. */
  setIntensa(v: boolean) {
    this.intensa = v
  }

  /** Agenda las notas de los próximos 150 ms (técnica de "lookahead"). */
  private programar() {
    const ctx = this.ctx
    if (!ctx) return
    const semi = 60 / BPM / 4
    if (this.proxima < ctx.currentTime) this.proxima = ctx.currentTime + 0.05 // volvió de segundo plano
    while (this.proxima < ctx.currentTime + 0.15) {
      if (!isMuted()) this.tocar(this.paso, this.proxima, semi)
      this.paso = (this.paso + 1) % PASOS
      if (this.paso === 0) this.vuelta++
      this.proxima += semi
    }
  }

  private tocar(p: number, t: number, semi: number) {
    const compas = Math.floor(p / 16)
    const s = p % 16
    const ac = ACORDES[compas]
    const tonos = [ac.triada[0], ac.triada[1], ac.triada[2], ac.triada[0] + 12]

    // Ostinato de cuerdas (staccato).
    this.nota(hz(tonos[OSTINATO[s]]), t, semi * 0.8, 'sawtooth', s % 4 === 0 ? 0.2 : 0.13, 2400)
    // Bajo en corcheas.
    if (s % 2 === 0) this.nota(hz(ac.bajo), t, semi * 1.8, 'sawtooth', 0.32, 700)
    // Colchón de metales al empezar cada compás.
    if (s === 0) for (const n of ac.triada) this.colchon(hz(n - 12), t, semi * 16)
    // Percusión.
    if (TAIKO.has(s) || (this.intensa && s % 2 === 0)) this.taiko(t, TAIKO_FUERTE.has(s) ? 1 : 0.55)
    if (s === 4 || s === 12) this.palmas(t, 0.32)
    if (this.intensa && s % 2 === 1) this.palmas(t, 0.08)
    // Melodía: una vuelta sí, otra no (así el loop respira).
    if (this.vuelta % 2 === 1) for (const [paso, n, dur] of MELODIA) if (paso === p) this.trompa(hz(n), t, semi * dur)
  }

  private filtro(corte: number) {
    const f = this.ctx!.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = corte
    return f
  }

  private nota(freq: number, t: number, dur: number, type: OscillatorType, vol: number, corte: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, t)
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + dur)
    o.connect(this.filtro(corte)).connect(g).connect(this.master!)
    o.start(t)
    o.stop(t + dur + 0.02)
  }

  /** Metales/cuerdas largas: dos sierras desafinadas con entrada suave. */
  private colchon(freq: number, t: number, dur: number) {
    const ctx = this.ctx!
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.25)
    g.gain.setValueAtTime(0.09, t + dur - 0.2)
    g.gain.exponentialRampToValueAtTime(0.001, t + dur)
    const f = this.filtro(1300)
    f.connect(g).connect(this.master!)
    for (const cents of [-7, 7]) {
      const o = ctx.createOscillator()
      o.type = 'sawtooth'
      o.frequency.setValueAtTime(freq, t)
      o.detune.value = cents
      o.connect(f)
      o.start(t)
      o.stop(t + dur + 0.02)
    }
  }

  /** Trompa heroica: sierra con vibrato leve. */
  private trompa(freq: number, t: number, dur: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    const vib = ctx.createOscillator()
    const vibG = ctx.createGain()
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(freq, t)
    vib.frequency.value = 5.5
    vibG.gain.value = freq * 0.006
    vib.connect(vibG).connect(o.frequency)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.06)
    g.gain.setValueAtTime(0.18, t + dur * 0.7)
    g.gain.exponentialRampToValueAtTime(0.001, t + dur)
    o.connect(this.filtro(1800)).connect(g).connect(this.master!)
    o.start(t); vib.start(t)
    o.stop(t + dur + 0.02); vib.stop(t + dur + 0.02)
  }

  /** Tambor grande: golpe grave con caída de tono + un poco de ruido para el ataque. */
  private taiko(t: number, fuerza: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime(190, t)
    o.frequency.exponentialRampToValueAtTime(55, t + 0.22)
    g.gain.setValueAtTime(1.1 * fuerza, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4)
    o.connect(g).connect(this.master!)
    o.start(t)
    o.stop(t + 0.42)
    this.ruidoCorto(t, 0.06, 900, 'lowpass', 0.5 * fuerza)
  }

  private palmas(t: number, vol: number) {
    this.ruidoCorto(t, 0.12, 1800, 'bandpass', vol)
  }

  private ruidoCorto(t: number, dur: number, freq: number, type: BiquadFilterType, vol: number) {
    const ctx = this.ctx!
    const s = ctx.createBufferSource()
    const f = ctx.createBiquadFilter()
    const g = ctx.createGain()
    s.buffer = this.ruido
    f.type = type
    f.frequency.value = freq
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + dur)
    s.connect(f).connect(g).connect(this.master!)
    s.start(t)
    s.stop(t + dur + 0.02)
  }
}

/** Un solo reproductor para toda la app. */
export const musicaBatalla = new MusicaEpica()
