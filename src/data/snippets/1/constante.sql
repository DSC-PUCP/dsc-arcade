-- why: Entre comillas simples es un texto fijo, no la columna: no ordena nada. Va sin comillas.

-- productos ordenados por precio
SELECT nombre, precio
FROM productos
WHERE stock > 0
ORDER BY 'precio';  @@
