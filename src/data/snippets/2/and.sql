-- why: Una ciudad no puede ser las dos a la vez: no devuelve nada. Debe ser OR.

-- alumnos de Lima y alumnos de Cusco
SELECT nombre, ciudad
FROM alumnos
WHERE ciudad = 'Lima' AND ciudad = 'Cusco'  @@
ORDER BY nombre;
