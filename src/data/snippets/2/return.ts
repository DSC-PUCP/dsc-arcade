// why: Falta "return": la función devuelve undefined.

function sumar(a: number, b: number) {
  const resultado = a + b;
  resultado;  @@
}
console.log(sumar(2, 3)); // undefined 😱
