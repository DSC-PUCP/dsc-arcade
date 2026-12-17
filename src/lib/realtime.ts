/**
 * Sala en tiempo real laptop ⇄ celulares.
 *
 * Modelo: la laptop (host) es la única autoridad. Los celulares mandan intenciones
 * (`send('join', …)`, `send('bid', …)`) y el host responde difundiendo el estado
 * completo (`send('state', snapshot)`) cada vez que cambia y como latido cada ~2 s,
 * así un celular que entra tarde o se reconecta se sincroniza solo.
 *
 * Transporte:
 * - Supabase Realtime (solo broadcast, sin tablas) si existen VITE_SUPABASE_URL y
 *   VITE_SUPABASE_ANON_KEY.
 * - Si no, BroadcastChannel: funciona entre pestañas del MISMO navegador. Sirve para
 *   desarrollar y probar (host en una pestaña, "celulares" en otras).
 *   Forzar local con `?rt=local` en la URL.
 */
import type { RealtimeChannel } from '@supabase/supabase-js'

export type RoomStatus = 'connecting' | 'online' | 'offline'
export interface Msg<T = unknown> { type: string; from: string; data: T }

export interface Room {
  readonly code: string
  readonly mode: 'supabase' | 'local'
  status: RoomStatus
  /** Envía a todos los demás de la sala (no se recibe a sí mismo). */
  send<T>(type: string, data: T): void
  /** Escucha un tipo de mensaje; devuelve la función para dejar de escuchar. */
  on<T>(type: string, cb: (data: T, from: string) => void): () => void
  onStatus(cb: (s: RoomStatus) => void): () => void
  close(): void
}

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const forceLocal = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('rt') === 'local'

export const realtimeMode: 'supabase' | 'local' = URL_ && KEY && !forceLocal ? 'supabase' : 'local'

/** Mensajes que se guardan mientras la sala no está conectada. */
const MAX_QUEUE = 30

/** Id estable del dispositivo/pestaña (sessionStorage: cada pestaña es un "celular" distinto al probar). */
export function clientId(): string {
  const k = 'dsc-arcade:client-id'
  let id = sessionStorage.getItem(k)
  if (!id) {
    id = Math.random().toString(36).slice(2, 10)
    sessionStorage.setItem(k, id)
  }
  return id
}

/** Código de sala corto, sin letras ambiguas (0/O, 1/I/L). */
export function newRoomCode(len = 4): string {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  return Array.from({ length: len }, () => abc[Math.floor(Math.random() * abc.length)]).join('')
}

/** URL que se pone en el QR: /play/<juego>/<código> (conserva ?rt=local si está activo). */
export function joinUrl(game: string, code: string): string {
  return `${window.location.origin}/play/${game}/${code}${forceLocal ? '?rt=local' : ''}`
}

/** Lee /play/<juego>/<código> de la URL actual. */
export function parsePlayPath(path = window.location.pathname): { game: string; code: string } | null {
  const m = path.match(/^\/play\/([a-z0-9-]+)\/([A-Za-z0-9]+)\/?$/)
  return m ? { game: m[1], code: m[2].toUpperCase() } : null
}

let sbPromise: Promise<import('@supabase/supabase-js').SupabaseClient> | null = null
function supabase() {
  sbPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(URL_!, KEY!, { realtime: { params: { eventsPerSecond: 20 } } }),
  )
  return sbPromise
}

export function openRoom(game: string, code: string): Room {
  const me = clientId()
  const name = `dsc-arcade:${game}:${code}`
  const handlers = new Map<string, Set<(data: unknown, from: string) => void>>()
  const statusCbs = new Set<(s: RoomStatus) => void>()
  let closed = false

  const dispatch = (m: Msg) => {
    if (m.from === me) return
    handlers.get(m.type)?.forEach((h) => h(m.data, m.from))
  }

  let rawSend: (m: Msg) => void = () => {}
  let teardown = () => {}
  const queue: Msg[] = []

  const room: Room = {
    code,
    mode: realtimeMode,
    status: 'connecting',
    send(type, data) {
      const m: Msg = { type, from: me, data }
      if (room.status === 'online') return rawSend(m)
      // Sin conexión: del estado completo solo sirve el último (llega uno cada ~2 s),
      // y la cola tiene tope para no soltar una avalancha de mensajes viejos al reconectar.
      if (type === 'state') {
        const prev = queue.findIndex((q) => q.type === 'state')
        if (prev >= 0) queue.splice(prev, 1)
      }
      queue.push(m)
      if (queue.length > MAX_QUEUE) queue.splice(0, queue.length - MAX_QUEUE)
    },
    on(type, cb) {
      const set = handlers.get(type) ?? new Set()
      set.add(cb as (data: unknown, from: string) => void)
      handlers.set(type, set)
      return () => set.delete(cb as (data: unknown, from: string) => void)
    },
    onStatus(cb) {
      statusCbs.add(cb)
      return () => statusCbs.delete(cb)
    },
    close() {
      closed = true
      teardown()
      handlers.clear()
      statusCbs.clear()
    },
  }

  const setStatus = (s: RoomStatus) => {
    if (closed) return
    room.status = s
    if (s === 'online') queue.splice(0).forEach((m) => rawSend(m))
    statusCbs.forEach((cb) => cb(s))
  }

  if (realtimeMode === 'local') {
    const bc = new BroadcastChannel(name)
    bc.onmessage = (e) => dispatch(e.data as Msg)
    rawSend = (m) => bc.postMessage(m)
    teardown = () => bc.close()
    queueMicrotask(() => setStatus('online'))
  } else {
    let ch: RealtimeChannel | null = null
    supabase().then((sb) => {
      if (closed) return
      ch = sb.channel(name, { config: { broadcast: { self: false, ack: false } } })
      ch.on('broadcast', { event: 'msg' }, ({ payload }) => dispatch(payload as Msg))
      ch.subscribe((s) => {
        if (s === 'SUBSCRIBED') setStatus('online')
        else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT' || s === 'CLOSED') setStatus('offline')
      })
      rawSend = (m) => void ch?.send({ type: 'broadcast', event: 'msg', payload: m })
    })
    teardown = () => {
      if (ch) void supabase().then((sb) => sb.removeChannel(ch!))
    }
  }

  return room
}
