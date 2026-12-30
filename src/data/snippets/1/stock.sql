-- why: Deja el stock en 1 en vez de restarle 1. Debe ser SET stock = stock - 1.

-- se vendió un teclado: descontarlo del stock
UPDATE productos
SET stock = 1  @@
WHERE nombre = 'Teclado';
