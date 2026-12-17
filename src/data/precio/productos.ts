// Productos de "Precio Justo Tech". Contenido editable: cambia precios, agrega o quita productos aquí.
// Imagen opcional: public/precio/<id>.webp (si no existe, se dibuja el emoji en grande).
//
// Precios en soles (S/). `fuente: 'estimado'` = estimación razonable que el equipo debe revisar antes del stand.
// Los que vienen de USD usan ~S/ 3.6 por dólar (también hay que revisarlo).
// Reglas de texto (las prueba contenido.test.ts): nombre ≤ 34 caracteres, 2–3 specs de ≤ 5 palabras,
// dato curioso ≤ 12 palabras. Nada de nombres reales de personas.

export interface Producto {
  id: string
  nombre: string
  emoji: string
  specs: string[]
  precio: number
  /** Dato curioso corto que sale tras la revelación (≤ 12 palabras). */
  dato: string
  /** Producto trampa: precio absurdo (gratis o carísimo). Máximo uno por partida. */
  trampa?: boolean
  fuente: string
  fecha: string
}

const ML = 'Mercado Libre Perú'
const EST = 'estimado'

export const PRODUCTOS: Producto[] = [
  // ---------- Baratitos (< S/ 60) ----------
  { id: 'cable-usbc', nombre: 'Cable USB-C a USB-C (1 m)', emoji: '🔌', specs: ['Carga rápida 60 W', 'Genérico, sin marca'], precio: 15, dato: 'Por fin un cable que entra a la primera.', fuente: EST, fecha: '2026-12' },
  { id: 'arduino-uno', nombre: 'Arduino Uno R3 (compatible)', emoji: '🤖', specs: ['ATmega328P a 16 MHz', '14 pines digitales'], precio: 39, dato: 'Tu primer LED parpadeando: el "Hola mundo" del hardware.', fuente: ML, fecha: '2026-12' },
  { id: 'esp32', nombre: 'ESP32 DevKit', emoji: '📡', specs: ['WiFi + Bluetooth', 'Doble núcleo 240 MHz'], precio: 46, dato: 'WiFi y Bluetooth por menos que un menú.', fuente: ML, fecha: '2026-12' },
  { id: 'usb-64', nombre: 'USB Kingston 64 GB', emoji: '💾', specs: ['USB 3.2', 'DataTraveler Exodia'], precio: 39, dato: '64 GB: miles de canciones o un node_modules.', fuente: 'Falabella / Mercado Libre Perú', fecha: '2026-12' },
  { id: 'jumpers', nombre: 'Pack de 65 cables jumper', emoji: '🧵', specs: ['Macho a macho', 'Para protoboard'], precio: 10, dato: 'Siempre falta uno. Siempre.', fuente: EST, fecha: '2026-12' },
  { id: 'mouse-basico', nombre: 'Mouse óptico USB básico', emoji: '🖱️', specs: ['1000 DPI', 'Con cable', 'Ambidiestro'], precio: 19, dato: 'El clásico mouse de laboratorio, con chicle de regalo.', fuente: EST, fecha: '2026-12' },
  { id: 'spotify', nombre: 'Spotify Premium (1 mes)', emoji: '🎧', specs: ['Plan individual', 'Sin anuncios'], precio: 20.9, dato: 'Música para programar sin que te interrumpan los anuncios.', fuente: 'RPP (tarifas Perú)', fecha: '2026-12' },
  { id: 'pasta-termica', nombre: 'Pasta térmica Arctic MX-4', emoji: '🧴', specs: ['Jeringa de 4 g', 'Para CPU y GPU'], precio: 35, dato: 'Se pone del tamaño de una arveja. No más.', fuente: EST, fecha: '2026-12' },

  // ---------- Medio (S/ 60 – 400) ----------
  { id: 'g502', nombre: 'Mouse Logitech G502 Hero', emoji: '🖱️', specs: ['25 600 DPI', '11 botones', 'Pesas ajustables'], precio: 159, dato: 'Once botones. Usarás dos.', fuente: 'Falabella Perú', fecha: '2026-12' },
  { id: 'dominio-pe', nombre: 'Dominio .pe (1 año)', emoji: '🌐', specs: ['tunombre.pe', 'Registro de un año'], precio: 110, dato: 'El .pe es el dominio oficial de Perú desde 1991.', fuente: 'kom.pe (precio promo 1er año)', fecha: '2026-12' },
  { id: 'kumara', nombre: 'Teclado mecánico Redragon Kumara', emoji: '⌨️', specs: ['Switches rojos', 'Formato TKL', 'Luces RGB'], precio: 149, dato: 'El clac-clac también es parte del rendimiento.', fuente: EST, fecha: '2026-12' },
  { id: 'chatgpt-plus', nombre: 'ChatGPT Plus (1 mes)', emoji: '🧠', specs: ['Suscripción mensual', '20 dólares'], precio: 72, dato: 'Precio en dólares: el tipo de cambio también juega.', fuente: 'estimado (USD 20 × 3.6)', fecha: '2026-12' },
  { id: 'cargador-20w', nombre: 'Cargador Apple USB-C 20 W', emoji: '🔋', specs: ['Solo el cubito', 'Sin cable'], precio: 99, dato: 'El cable se vende aparte, obvio.', fuente: EST, fecha: '2026-12' },
  { id: 'c920', nombre: 'Webcam Logitech C920', emoji: '📷', specs: ['Full HD 1080p', 'Micrófono estéreo'], precio: 279, dato: 'La webcam más vista en clases virtuales del 2020.', fuente: EST, fecha: '2026-12' },
  { id: 'ssd-1tb', nombre: 'SSD NVMe 1 TB Kingston NV3', emoji: '💽', specs: ['PCIe 4.0', 'Hasta 6000 MB/s'], precio: 299, dato: 'Tu laptop vieja revive con uno de estos.', fuente: EST, fecha: '2026-12' },
  { id: 'jbl-tune', nombre: 'Audífonos JBL Tune 520BT', emoji: '🎵', specs: ['Bluetooth 5.3', '57 h de batería'], precio: 199, dato: 'Cincuenta y siete horas: aguanta toda una hackathon.', fuente: EST, fecha: '2026-12' },
  { id: 'router-ax', nombre: 'Router TP-Link Archer AX55', emoji: '📶', specs: ['WiFi 6', 'Doble banda'], precio: 349, dato: 'WiFi 6 no arregla que el router esté en la cocina.', fuente: EST, fecha: '2026-12' },
  { id: 'copilot', nombre: 'GitHub Copilot Pro (1 año)', emoji: '🧑‍✈️', specs: ['Plan anual', '100 dólares'], precio: 360, dato: 'Con correo universitario verificado puede salirte gratis.', fuente: 'estimado (USD 100 × 3.6)', fecha: '2026-12' },

  // ---------- Alto (S/ 400 – 2 000) ----------
  { id: 'rpi5', nombre: 'Raspberry Pi 5 (8 GB)', emoji: '🍓', specs: ['CPU 4 núcleos 2.4 GHz', '8 GB de RAM'], precio: 480, dato: 'Una compu entera del tamaño de una tarjeta.', fuente: 'estimado (importado)', fecha: '2026-12' },
  { id: 'airpods-pro3', nombre: 'AirPods Pro 3', emoji: '🎶', specs: ['Cancelación de ruido', 'Estuche USB-C'], precio: 1199, dato: 'Perder uno solo duele más que perder los dos.', fuente: 'Mercado Libre Perú (tienda oficial)', fecha: '2026-12' },
  { id: 'monitor-27', nombre: 'Monitor 27" IPS 144 Hz', emoji: '🖥️', specs: ['Resolución QHD', '1 ms de respuesta'], precio: 899, dato: 'Dos monitores: productividad doble, o eso dicen.', fuente: EST, fecha: '2026-12' },
  { id: 'kindle', nombre: 'Kindle Paperwhite', emoji: '📚', specs: ['Pantalla 7"', 'Resistente al agua'], precio: 799, dato: 'Su batería dura semanas. Tu celular, ni un día.', fuente: EST, fecha: '2026-12' },
  { id: 'rtx-5060', nombre: 'Tarjeta gráfica RTX 5060', emoji: '🔥', specs: ['8 GB GDDR7', 'DLSS 4'], precio: 1599, dato: 'Corre juegos… y modelos de IA chiquitos.', fuente: EST, fecha: '2026-12' },
  { id: 'silla-gamer', nombre: 'Silla gamer reclinable', emoji: '💺', specs: ['Reclinable 180°', 'Cojín lumbar'], precio: 699, dato: 'No sube los FPS, pero cuida tu espalda.', fuente: EST, fecha: '2026-12' },

  // ---------- Top (≥ S/ 2 000) ----------
  { id: 'ps5-slim', nombre: 'PlayStation 5 Slim con lectora', emoji: '🕹️', specs: ['1 TB SSD', 'Lectora de discos'], precio: 2599, dato: 'Pesa menos que la PS5 original. Un poquito.', fuente: 'Falabella Perú', fecha: '2026-12' },
  { id: 'switch-2', nombre: 'Nintendo Switch 2', emoji: '🎮', specs: ['Pantalla 7.9"', '256 GB'], precio: 2499, dato: 'Los Joy-Con ahora se pegan con imanes.', fuente: EST, fecha: '2026-12' },
  { id: 'macbook-air-m4', nombre: 'MacBook Air M4 13"', emoji: '💻', specs: ['16 GB RAM', '256 GB SSD', 'Chip M4'], precio: 5799, dato: 'No tiene ventilador: cero ruido, cero excusas.', fuente: 'Hiraoka', fecha: '2026-12' },
  { id: 'iphone-17-pro-max', nombre: 'iPhone 17 Pro Max 256 GB', emoji: '📱', specs: ['Chip A19 Pro', 'Triple cámara 48 MP'], precio: 6799, dato: 'Precio de lanzamiento en tienda oficial peruana.', fuente: 'iShop Perú (vía Líbero)', fecha: '2025-10' },
  { id: 'laptop-gamer', nombre: 'Laptop gamer RTX 5070', emoji: '🚀', specs: ['Intel Core i7', '32 GB RAM', 'Pantalla 165 Hz'], precio: 7499, dato: 'Su cargador pesa casi lo mismo que una laptop.', fuente: EST, fecha: '2026-12' },
  { id: 'quest-3', nombre: 'Meta Quest 3 (512 GB)', emoji: '🥽', specs: ['Realidad mixta', 'Sin cables'], precio: 2799, dato: 'Ojo con la mesa: en VR no la ves.', fuente: EST, fecha: '2026-12' },
  { id: 'galaxy-ultra', nombre: 'Samsung Galaxy S25 Ultra', emoji: '📲', specs: ['256 GB', 'Lápiz S Pen', 'Cámara 200 MP'], precio: 4299, dato: 'Doscientos megapíxeles para fotografiar el almuerzo.', fuente: EST, fecha: '2026-12' },

  // ---------- Trampas ----------
  { id: 'pano-apple', nombre: 'Paño de limpieza de Apple', emoji: '🧽', specs: ['Microfibra suave', 'Logo de la manzana'], precio: 99, trampa: true, dato: 'Sí, es un trapito. "Compatible" con todos sus equipos.', fuente: 'Líbero (EUR 25 ≈ S/ 99)', fecha: '2024-06' },
  { id: 'vscode', nombre: 'Licencia de VS Code', emoji: '🧑‍💻', specs: ['Editor de código', 'Licencia de por vida'], precio: 0, trampa: true, dato: 'Gratis y open source. El café sí se paga.', fuente: 'gratuito', fecha: '2026-12' },
  { id: 'ruedas-mac', nombre: 'Kit de ruedas para Mac Pro', emoji: '🛞', specs: ['Cuatro ruedas', 'Acero inoxidable'], precio: 2500, trampa: true, dato: 'Cuatro ruedas a precio de laptop. Ya lo descontinuaron.', fuente: 'Apple (USD 699 × 3.6), MacRumors', fecha: '2026-03' },
  { id: 'student-pack', nombre: 'GitHub Student Developer Pack', emoji: '🎓', specs: ['Herramientas pro', 'Dominios y nube'], precio: 0, trampa: true, dato: 'Gratis con tu correo universitario. ¡Pídelo hoy!', fuente: 'gratuito', fecha: '2026-12' },
]
