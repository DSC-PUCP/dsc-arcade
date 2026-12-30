-- why: BETWEEN va de menor a mayor: así no devuelve nada. Debe ser BETWEEN 2 AND 3.

-- productos que cuestan de 2 a 3 soles
SELECT nombre, precio
FROM productos
WHERE precio BETWEEN 3 AND 2  @@
ORDER BY precio;
