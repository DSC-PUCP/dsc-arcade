// why: map también pasa el índice, y parseInt lo toma como base. Usa map(Number).

const textos = ["10", "10", "10"];
const nums = textos.map(parseInt);  @@
console.log(nums); // esperado: [10, 10, 10]
