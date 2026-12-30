-- why: SUM da la suma de todos los precios. Para el promedio se usa AVG.

-- precio promedio de los productos
SELECT
  SUM(precio) AS promedio  @@
FROM productos
WHERE stock > 0;
