-- why: id existe en las dos tablas: SQL no sabe cuál usar. Debe ser a.id o n.id.

SELECT
  id,  @@
  a.nombre,
  n.nota
FROM alumnos a
JOIN notas n ON n.alumno_id = a.id;
