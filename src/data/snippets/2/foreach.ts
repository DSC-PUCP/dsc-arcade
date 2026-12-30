// why: forEach no devuelve nada (undefined). Para crear otra lista se usa map.

const nums = [1, 2, 3];
const dobles = nums.forEach((n) => n * 2);  @@
console.log(dobles); // esperado: [2, 4, 6]
