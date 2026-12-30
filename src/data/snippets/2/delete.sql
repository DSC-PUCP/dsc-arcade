-- why: Falta el WHERE: así se borran TODOS los alumnos.

-- borrar solo a Ana (id 7)
SELECT COUNT(*) FROM alumnos;
DELETE FROM alumnos;  @@
SELECT COUNT(*) FROM alumnos;
