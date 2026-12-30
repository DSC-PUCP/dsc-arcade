-- why: Une por la columna equivocada: debe ser n.alumno_id = a.id.

-- notas: id, alumno_id, curso, nota
SELECT a.nombre, n.curso, n.nota
FROM alumnos a
JOIN notas n
  ON n.id = a.id  @@
WHERE n.nota >= 11;
