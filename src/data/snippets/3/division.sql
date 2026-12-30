-- why: Divide enteros, así que casi siempre da 0. Usa COUNT(correo) * 1.0 / COUNT(*).

-- proporción de alumnos con correo (de 0 a 1)
SELECT
  ciudad,
  COUNT(correo) / COUNT(*) AS proporcion  @@
FROM alumnos
GROUP BY ciudad;
