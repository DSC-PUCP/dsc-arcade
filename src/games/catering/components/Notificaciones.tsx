import type { Notificacion } from '../tipos'

// Posiciones fijas en los bordes; cada notificación toma una según su uid, torcida como sticker.
const SLOTS = [
  { top: 160, right: 16, rot: 3 },
  { top: 300, left: 12, rot: -4 },
  { top: 380, right: 20, rot: -2 },
  { top: 230, right: 8, rot: 5 },
  { top: 410, left: 18, rot: 2 },
  { top: 190, left: 26, rot: -3 },
]

/** Lluvia de notificaciones de ambiente. No bloquean; las clicables suman si las tocas a tiempo. */
export function Notificaciones({ items, data, onClic }: { items: { uid: number; id: string }[]; data: Notificacion[]; onClic: (uid: number) => void }) {
  return (
    <div className="cat-notifs" aria-live="polite">
      {items.map((n) => {
        const d = data.find((x) => x.id === n.id)
        if (!d) return null
        const { rot, ...pos } = SLOTS[n.uid % SLOTS.length]
        return (
          <button
            key={n.uid}
            className={`cat-notif ${d.clic ? 'clic' : ''}`}
            style={{ ...pos, rotate: `${rot}deg` }}
            onClick={() => onClic(n.uid)}
            tabIndex={-1}
          >
            {d.de && <b>{d.de}</b>}
            <span>{d.texto}</span>
          </button>
        )
      })}
    </div>
  )
}
