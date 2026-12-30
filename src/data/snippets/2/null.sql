-- why: NULL no se compara con =. Se usa IS NULL.

-- alumnos sin correo registrado
SELECT id, nombre
FROM alumnos
WHERE correo = NULL  @@
ORDER BY nombre;
