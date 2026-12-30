-- why: AND se evalúa antes que OR. Faltan paréntesis alrededor de las dos ciudades.

-- mayores de edad que viven en Lima o Cusco
SELECT nombre, ciudad, edad
FROM alumnos
WHERE ciudad = 'Lima' OR ciudad = 'Cusco' AND edad >= 18  @@
ORDER BY nombre;
