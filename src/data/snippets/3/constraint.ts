// why: T puede ser cualquier cosa, incluso sin length. Falta <T extends { length: number }>.

const primero = <T>(lista: T[]): T => lista[0];
const largo = <T>(valor: T): number => valor.length;  @@
const igual = <T>(valor: T): T => valor;

console.log(primero([1, 2, 3]));
console.log(largo("hola"));
console.log(igual(true));
