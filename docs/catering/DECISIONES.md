# ¿Y EL CATERING? — Decisiones tomadas y pendientes

Donde la spec (v0.2) era ambigua, se eligió lo más divertido y simple. Todo se puede cambiar en datos o en `arcade.json`.

## Decisiones

1. **Nombre:** se queda “¿Y EL CATERING?”.
2. **Protagonista:** el jugador es “el organizador de DSC” en primera persona. La junta aparece en el chat como **Presi** y **Vice** (no nombres reales); se cambia en `JUNTA` de `src/data/catering/personajes.ts`.
3. **Balance:** los pilares arrancan entre **15 y 25** (la spec decía 10–20). Con 10–20, jugar bien solo llegaba a la ruleta el 27 % de las veces. Con la partida de 2 minutos (~33 decisiones en vez de ~24) los puntajes suben, así que la ruleta pide **720** (antes 650). Simulación de 120 partidas por bot: jugar siempre la “buena” da 761 pts de promedio y ruleta el 84 %; al azar, 505 pts y ruleta el 3 %; sin tocar nada, ~220. Un humano no sabe cuál es la buena, así que queda entre ambos. Se revisa con `npm run simular:catering` (usa `CFG_SIM`, que una prueba obliga a mantener igual a `arcade.json`).
4. **Puntaje:** fórmula de la spec §5.2. Además, el premio sube un 25 % de lo conseguido en sponsors, y los asistentes son asistencia × 2,2.
5. **Final secreto “caos”:** si eliges solo opciones absurdas (6 o más), el titular es “LA MEJOR HACKATHON DE LA HISTORIA (POR ACCIDENTE)” y sumas +200.
6. **Responder rápido** (menos de 1,5 s) da +2 de Aura.
7. **Llamadas de Zoom:** la primera vez que respondes en una llamada estás muteado y pierdes 1 s. Pasa una vez por partida.
8. **Interrupciones:** cada una sale como máximo una vez por partida. Tienes 4 s para decidir; si no decides, te quedas. Las que dejas abiertas quedan arriba como botones rojos con su día de vencimiento, y puedes atenderlas cuando quieras (abandonando la conversación).
9. **Paseo de Cawama:** la opción dorada “Pedir el Auditorio FECI ✨” aparece en la tarjeta de la FECI. Cadena: correo → “mejor en persona” (−1 día) → reunión de 3 burbujas que se pasan solas → 97 % “Podemos verlo el sábado” / 3 % “CAWAMA DIJO SÍ”. Desde el correo o la cita, siempre puedes soltar a Cawama e ir con Rodado o Beltrón.
10. **Solario:** sin rol en la spec; aquí es “el señor de las extensiones” que presta enchufes y un proyector.
11. **Personal de DOES:** “Yoana (DOES)”, diseño genérico.
12. **Personajes inventados** para rellenar: Doña Caty (cafetería), la Mentora Senior y la Tía Gladys (notificación).
13. **Agrupaciones** (DSC UNI, DSC UTP, IEEE CS PUCP, IEEE CS UTEC) van con su nombre, como dice la spec, sin logos.
14. **Pruebas:** con el runner nativo de Node (`node --test`), sin dependencias nuevas. Una prueba revisa que no aparezcan nombres reales comparando huellas sha256, para no guardar esos nombres en el repo.
15. **Atajo de desarrollo:** en `npm run dev`, `?catering_s=20` acorta la partida para probar el final. No existe en el build de producción.
16. **Duración:** 2 minutos = 14 días (config `gameSeconds: 120`, ~8,6 s por día). Los segundos por decisión no cambiaron (5 → 4 → 3). Si cambias `gameSeconds`, actualiza `CFG_SIM` en `simulador.ts` y revisa `prizeMinScore` con el simulador. El rango “Evento bacán” sube a 720 para coincidir con la ruleta.
17. **¿Cómo se juega?:** como casi nadie en el stand ha organizado un evento, después del chat de la junta hay 3 pasos opcionales que narra Bugle (`components/Intro.tsx`, textos en `src/data/catering/tutorial.ts`): 1) qué es una hackathon y los 7 pilares explicados en cristiano; 2) las reglas (1-2-3 antes de la barra, si no decides igual pasa el día, emergencias, notificaciones, Aura, modo pánico); 3) con quién te cruzas (universidad, sponsors, agrupaciones) y qué pasa al final. Enter/→ avanza, ← vuelve, Esc o “Saltar” va directo al juego. “Organizar otra” no repite el tutorial.
18. **Música de fondo:** chiptune sintetizado con Web Audio (`musica.ts`, sin archivos, funciona offline), en loop durante la partida, y acelera en modo pánico. Se prende o apaga con el botón 🎵 de la portada o de la partida; la elección se guarda en el navegador (`dsc-arcade:catering-musica`) y por defecto está prendida. Respeta el botón general de Silenciar. Viene de la rama `feat/catering-2min-musica`, sin su selector 90 s / 2 min porque el juego ya dura 2 minutos fijos. No va en `arcade.json` porque la prueba de `CFG_SIM` exige que ese bloque sea igual al del simulador.

## Pendientes

- **Fase 7 (arte):** faltan todos los PNG. Rutas y prompts en `docs/catering/PROMPTS_ARTE.md`. Mientras tanto se ven placeholders.
- Confirmar los nombres parodia de §7.0, el rol de Solario y si el personal de DOES va con nombre.
- Confirmar si se pueden usar los nombres de las agrupaciones (y sus logos).
- Confirmar cómo quieren que aparezca la junta (Presi/Vice o nombres).
- Prueba con 3 personas del equipo (métrica de la spec: reírse 3 veces) y ajustar chistes.
- El rango “Leyenda del DSC” (≥ 850) ahora sale a veces con 2 minutos (máximo simulado: 874). Queda como reto.
- Probar con gente que no organiza eventos si el tutorial se entiende sin que nadie del stand explique, y si 720 pts es alcanzable para un humano (si casi nadie llega, bajar a ~680).
- Revisar que ningún sponsor inventado se parezca a una empresa real.
