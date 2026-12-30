-- why: JOIN descarta a los clientes sin pedidos. Para conservarlos se usa LEFT JOIN.

-- clientes que nunca hicieron un pedido
SELECT c.nombre
FROM clientes c
JOIN pedidos p  @@
  ON p.cliente_id = c.id
WHERE p.id IS NULL;
