// why: asientos es un Set<number>: solo acepta números, y "A-12" es un string.

const asientos = new Set<number>([7, 8]);  @@
const filas = new Set<string>(["A", "B"]);
filas.add("C");
asientos.add(9);
asientos.add("A-12");  @@
console.log(asientos.size, filas.size);
