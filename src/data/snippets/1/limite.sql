-- why: Se piden 5 productos, pero LIMIT 10 trae hasta 10.

-- 5 productos con stock
SELECT nombre, precio
FROM productos
WHERE stock > 0
LIMIT 10;  @@
