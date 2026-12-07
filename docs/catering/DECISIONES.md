# ¿Y EL CATERING? — Decisiones tomadas y pendientes

Donde la spec (v0.2) era ambigua, se eligió lo más divertido y simple. Todo se puede cambiar en datos o en `arcade.json`.

## Decisiones

1. **Nombre:** se queda “¿Y EL CATERING?”.
2. **Protagonista:** el jugador es “el organizador de DSC” en primera persona. La junta aparece en el chat como **Presi** y **Vice** (no nombres reales); se cambia en `JUNTA` de `src/data/catering/personajes.ts`.
3. **Balance:** los pilares arrancan entre **15 y 25** (la spec decía 10–20). Con 10–20, jugar bien solo llegaba a la ruleta el 27 % de las veces. Ahora (simulación de 300 partidas por bot): jugar bien da 664 pts de promedio y ruleta el 60 %; al azar, 433 pts y ruleta casi nunca; sin tocar nada, ~217. Se revisa con `npm run simular:catering`.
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
16. **Duración:** 90 s (config `gameSeconds`). En la intro se puede elegir **2 min** (`longGameSeconds`); como así es más fácil, la ruleta pide **750** pts (`longPrizeMinScore`) en vez de 650. Simulado: jugar bien llega a la ruleta ~60 % en ambos modos. La elección se recuerda en el navegador.
17. **Música de fondo:** chiptune sintetizado con Web Audio (sin archivos), en loop, y acelera en modo pánico. Se apaga con el botón 🎵 de la intro o de la partida, y respeta el botón general de Silenciar. Por defecto encendida (`music` en `arcade.json`).

## Pendientes

- **Fase 7 (arte):** faltan todos los PNG. Rutas y prompts en `docs/catering/PROMPTS_ARTE.md`. Mientras tanto se ven placeholders.
- Confirmar los nombres parodia de §7.0, el rol de Solario y si el personal de DOES va con nombre.
- Confirmar si se pueden usar los nombres de las agrupaciones (y sus logos).
- Confirmar cómo quieren que aparezca la junta (Presi/Vice o nombres).
- Prueba con 3 personas del equipo (métrica de la spec: reírse 3 veces) y ajustar chistes.
- El rango “Leyenda del DSC” (≥ 850) casi no sale (máximo simulado: 810). Decidir si se baja el umbral o se deja como reto.
- Revisar que ningún sponsor inventado se parezca a una empresa real.
