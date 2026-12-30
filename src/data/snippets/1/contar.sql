-- why: COUNT cuenta filas. Para sumar el dinero se usa SUM(precio).

-- cuánto cuesta comprar uno de cada producto
SELECT
  COUNT(precio) AS total  @@
FROM productos
WHERE stock > 0;
