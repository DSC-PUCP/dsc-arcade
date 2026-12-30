-- why: Sin condición combina cada alumno con todas las notas. Falta un JOIN con ON n.alumno_id = a.id.

-- cada alumno con sus propias notas
SELECT a.nombre, n.curso, n.nota
FROM alumnos a, notas n  @@
WHERE n.nota >= 11
ORDER BY a.nombre;
