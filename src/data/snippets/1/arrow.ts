// why: n * 2 devuelve number, pero la función declara que devuelve string.

const saludo = (nombre: string): string => "Hola " + nombre;
const doble = (n: number): string => n * 2;  @@
console.log(saludo("Ana"), doble(4));
