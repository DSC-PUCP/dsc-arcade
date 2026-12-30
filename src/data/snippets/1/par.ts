// why: Un número par tiene residuo 0, no 1.

function esPar(n: number) {
  return n % 2 === 1;  @@
}
console.log(esPar(4)); // esperado: true
