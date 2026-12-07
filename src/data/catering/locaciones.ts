import type { Locacion } from '../../games/catering/tipos.ts'

// Fondos: public/catering/locaciones/<id>.png (1920×1080). Si no hay, sale un degradado con franjas "/".
const lista: Locacion[] = [
  { id: 'pabellon_v', nombre: 'Pabellón V', emoji: '🏫', color: '#7be36f' },
  { id: 'feci', nombre: 'La FECI', emoji: '🏛️', color: '#ffd23f' },
  { id: 'does', nombre: 'DOES', emoji: '🗃️', color: '#b9b3ff' },
  { id: 'oficina_cawama', nombre: 'Oficina de Cawama (FECI)', emoji: '📬', color: '#ffe58a' },
  { id: 'auditorio_feci', nombre: 'Auditorio FECI ✨', emoji: '🚪', color: '#fff3b0' },
  { id: 'puerta_florido', nombre: 'Puerta de Luis Florido', emoji: '🚪', color: '#d8d4ff' },
  { id: 'san_isidro', nombre: 'Oficina en San Isidro', emoji: '🏙️', color: '#9fd8ff' },
  { id: 'zoom', nombre: 'Videollamada', emoji: '💻', color: '#2b2670' },
  { id: 'dco', nombre: 'DCO', emoji: '🗂️', color: '#e9f9e7' },
  { id: 'seguridad', nombre: 'Oficina de Seguridad (dirección desactualizada)', emoji: '🚧', color: '#ffd23f' },
  { id: 'campus', nombre: 'Campus PUCP', emoji: '🌳', color: '#a8ec9f' },
  { id: 'salon_pepita', nombre: 'Salón random', emoji: '🎮', color: '#ff9f9f' },
  { id: 'pasillo', nombre: 'El pasillo', emoji: '🧯', color: '#d9d9e8' },
  { id: 'cafeteria', nombre: 'Cafetería', emoji: '🍕', color: '#ffb4a2' },
  { id: 'junta', nombre: 'Grupo “DSC Junta 💚”', emoji: '📱', color: '#e9f9e7' },
]

export const LOCACIONES: Record<string, Locacion> = Object.fromEntries(lista.map((l) => [l.id, l]))
