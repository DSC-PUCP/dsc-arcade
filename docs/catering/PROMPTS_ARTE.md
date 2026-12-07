# ¿Y EL CATERING? — Prompts de arte

Sacado de `SPEC_JUEGO_Y_EL_CATERING.md` §10. Misma receta que `BUGLE_PROMPTS.md`: un bloque base fijo + una línea por variante.
El juego **ya funciona sin arte**: si falta un PNG, dibuja un placeholder (tarjeta de color con el nombre). Cuando llegue una imagen, basta con dejarla en la ruta indicada con ese nombre exacto; no hay que tocar código.

## Dónde van los archivos

| Tipo | Ruta | Nombres |
|---|---|---|
| Personajes | `public/catering/personajes/` | `<id>-neutral.png` (obligatorio) y `<id>-reaccion.png` (opcional; se usa tras una decisión) |
| Locaciones | `public/catering/locaciones/` | `<id>.png` (1920×1080) |

Los `id` están en `src/data/catering/personajes.ts` y `src/data/catering/locaciones.ts` (y abajo).

## Bloque base — personajes

```
Ilustración de personaje para videojuego, estilo cartoon tipo sticker, amigable y expresivo, proporciones caricaturescas (cabeza un poco más grande), contorno grueso color azul tinta #2B2670, colores planos con sombreado suave. Paleta de acentos: verde #64C462 / #7BE36F, amarillo #FFD23F, coral #FF6B6B, lila #B9B3FF. Cuerpo hasta la cintura, mirando ligeramente hacia la cámara, sin texto, sin marco, sin sombra en el piso. Debe verse como el mismo universo que la mascota adjunta (Bugle, pingüino con capucha). Fondo transparente (si no es posible: blanco puro #FFFFFF liso). Formato vertical 1024x1536 PNG.
Caricatura respetuosa y cariñosa: rasgos reconocibles de la foto de referencia, sin exagerar defectos físicos.
```

Adjuntar siempre `media/bugle/bugle-original-ref.webp` + foto de referencia (si es una persona real).

## Variantes por personaje

| id | Personaje | Línea de variante |
|---|---|---|
| `rodado` | Ing. Rodado | 🔲 Falta descripción/foto. Neutral: brazos cruzados, ceja levantada, cara de “¿dígame?”. Reacción: pulgar arriba, sonrisa leve. |
| `cawama` | Alberto Cawama | 🔲 Falta descripción/foto. Neutral: sonrisa amable con agenda en la mano, bandeja de correo desbordada. Reacción: señalando un calendario que dice “SÁBADO”. |
| `florido` | Luis Florido | Hombre delgado de lentes, mayor, cárdigan, sonrisa paciente. Reacción: señala hacia un lado (“eso lo ve Beltrón”). 🔲 foto |
| `beltron` | Beltrón | 🔲 Pendiente. Coordinador del V con taza verde. Reacción: sello en mano. |
| `bartola` | Bartola | 🔲 Pendiente. Coordinador de Telecom con taza amarilla y antena de juguete. |
| `otro_coord` | El Otro Coordinador | 🔲 Pendiente (no sabemos su nombre). Coordinador de Electrónica con taza lila y un multímetro. |
| `solario` | Solario | 🔲 Pendiente (rol por confirmar). Neutral: cargando tres extensiones y un proyector. |
| `does` | Yoana (DOES) | Mujer joven genérica con fotocheck “DOES”, auriculares de call center, laptop. Reacción: cara de “se cayó el sistema”. |
| `dco` | DCO | Oficinista con carpeta gigante que dice “PLANTILLA v7”. Reacción: niega con la cabeza. |
| `seguridad` | Seguridad | Guardia con chaleco y portapapeles. Reacción: niega con el dedo. |
| `cafeteria` | Doña Caty (cafetería) | Señora de cafetería con mandil y libreta de pedidos. Reacción: calculadora en mano. |
| `entregables` | Sr. Entregables | Traje y gafas de sol, lista de pedidos larguísima. |
| `chill` | La Chill Corp | Hoodie y café, relajado en un puf. |
| `brayan` | Brayan de DisruptIA | Polera de cuello tortuga y celular, pose de keynote. |
| `chipchevere` | ChipChévere S.A.C. | Chaleco lleno de chips y laptops bajo el brazo. |
| `codocorp` | CodoCorp | Sonrisa enorme, brazo estirado larguísimo. |
| `chamba` | Corporación Chamba Infinita | Villano de traje con monóculo y bolsa con “S/ 100”. |
| `dsc_uni` | Rep. DSC UNI | Estudiante con polo que dice “DSC UNI” en grande. 🔲 confirmar logos |
| `dsc_utp` | Rep. DSC UTP | Estudiante con polo “DSC UTP”. 🔲 confirmar logos |
| `ieee_pucp` | Rep. IEEE CS PUCP | Estudiante con polo “IEEE CS PUCP”. 🔲 confirmar logos |
| `ieee_utec` | Rep. IEEE CS UTEC | Estudiante con polo “IEEE CS UTEC”, mirando el celular (te dejó en visto). 🔲 confirmar logos |

## Bloque base — locaciones

```
Fondo de escenario para videojuego tipo novela visual, estilo ilustración plana tipo sticker, contornos azul tinta #2B2670, colores luminosos y alegres, paleta verde #64C462, menta #E9F9E7, amarillo #FFD23F, lila #B9B3FF. Sin personas, sin texto legible. Composición: espacio libre en el centro-izquierda para un personaje, tercio inferior simple y poco detallado. Basado en la foto de referencia adjunta, reconocible pero simplificado. Formato horizontal 1920x1080 PNG.
```

Adjuntar: foto real del lugar + una captura de DSC Arcade (para la paleta).

| id | Locación | Estado |
|---|---|---|
| `pabellon_v` | Pabellón V | ✅ imagen existe, 🔲 pasar archivo |
| `feci` | La FECI | ✅ imagen existe, 🔲 pasar archivo |
| `does` | DOES | ✅ imagen existe, 🔲 pasar archivo |
| `oficina_cawama` | Oficina de Cawama | 🔲 |
| `auditorio_feci` | Auditorio FECI (puertas cerradas, brillo celestial) | 🔲 |
| `puerta_florido` | Puerta de la oficina de Luis Florido | 🔲 |
| `san_isidro` | Oficina de sponsor en San Isidro (sin marcas) | 🔲 |
| `dco` | Oficina DCO | 🔲 |
| `seguridad` | Oficina de Seguridad | 🔲 |
| `campus` | Espacio random del campus | 🔲 |
| `salon_pepita` | Salón donde se baja pepita | 🔲 |
| `pasillo` | El pasillo (escenario de derrota) | 🔲 |
| `cafeteria` | Cafetería / food truck | 🔲 |

`zoom` y `junta` se dibujan con UI (videollamada y chat), no necesitan imagen.
