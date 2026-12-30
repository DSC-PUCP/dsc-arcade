// why: sort() ordena como texto ("100" < "25"). Hay que usar sort((a, b) => a - b).

const puntajes = [100, 25, 9, 1000];
puntajes.sort();  @@
console.log(puntajes); // esperado [9, 25, 100, 1000]
