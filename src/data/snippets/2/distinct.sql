-- why: Así se repite la ciudad por cada alumno. Falta SELECT DISTINCT ciudad.

-- lista de ciudades, sin repetir
SELECT ciudad  @@
FROM alumnos
WHERE ciudad IS NOT NULL
ORDER BY ciudad;
