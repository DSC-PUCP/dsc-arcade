// why: "cancelado" no está en la unión Estado: solo se permite "pendiente", "enviado" o "entregado".

type Estado = "pendiente" | "enviado" | "entregado";  @@

let pedido: Estado = "pendiente";
console.log(pedido);
pedido = "enviado";
console.log(pedido);
pedido = "cancelado";  @@
console.log(pedido);
