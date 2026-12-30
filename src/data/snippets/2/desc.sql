-- why: ASC ordena de menor a mayor y trae los más baratos. Debe ser DESC.

-- los 3 productos más caros
SELECT nombre, precio
FROM productos
ORDER BY precio ASC  @@
LIMIT 3;
