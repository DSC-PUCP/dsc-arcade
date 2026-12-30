-- why: WHERE no acepta MAX directo. Va en una subconsulta: (SELECT MAX(precio) FROM productos).

-- el producto más caro
SELECT nombre, precio
FROM productos
WHERE precio = MAX(precio)  @@
ORDER BY nombre;
