// why: "5" es texto: + los pega y da "53". Hay que usar Number(texto) + 3.

const texto = "5"; // viene de un input
const total = texto + 3;  @@
console.log(total); // esperado: 8
