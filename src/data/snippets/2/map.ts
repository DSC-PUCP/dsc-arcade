// why: Con llaves {} la arrow function necesita "return". Sin llaves devolvería el valor.

const precios = [10, 20, 30];
const conImpuesto = precios.map((p) => { p * 1.18 });  @@
console.log(conImpuesto); // [undefined, undefined, undefined]
