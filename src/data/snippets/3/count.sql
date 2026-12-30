-- why: COUNT(correo) ignora los NULL. Para contar todas las filas se usa COUNT(*).

-- cuántos alumnos hay por ciudad (varios no tienen correo)
SELECT
  ciudad,
  COUNT(correo) AS total  @@
FROM alumnos
GROUP BY ciudad;
