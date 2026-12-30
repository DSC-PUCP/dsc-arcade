-- why: Para comparar con una lista de valores se usa IN, no =.

-- alumnos de Lima o Cusco
SELECT nombre, ciudad
FROM alumnos
WHERE ciudad = ('Lima', 'Cusco')  @@
ORDER BY nombre;
