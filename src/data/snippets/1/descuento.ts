// why: precio * 0.2 es el descuento, no el precio final. Debe ser precio * 0.8.

// 20% de descuento
const precio: number = 100;
const final: number = precio * 0.2;  @@
console.log("Pagas:", final); // esperado: 80
