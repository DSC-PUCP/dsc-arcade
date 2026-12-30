-- why: <> significa "distinto de". Para los de Lima se usa =.

-- alumnos que viven en Lima
SELECT nombre, edad
FROM alumnos
WHERE ciudad <> 'Lima'  @@
ORDER BY nombre;
