-- why: DROP TABLE elimina la tabla completa. Para borrar solo las filas: DELETE FROM carrito.

-- vaciar el carrito y seguir usando la tabla
DROP TABLE carrito;  @@
INSERT INTO carrito (producto, cantidad)
VALUES ('Teclado', 1);
