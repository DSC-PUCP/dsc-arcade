-- why: El total de una venta es cantidad por precio, no cantidad más precio.

-- total vendido por producto
SELECT
  producto,
  SUM(cantidad) AS unidades,
  SUM(cantidad + precio) AS total  @@
FROM ventas
GROUP BY producto;
