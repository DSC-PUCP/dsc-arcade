-- why: MIN da el más barato. Para el más alto se usa MAX.

-- precio más alto de la tienda
SELECT
  MIN(precio) AS mas_alto  @@
FROM productos
WHERE stock > 0;
