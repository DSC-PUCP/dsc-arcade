// why: No copia: los dos nombres apuntan a la misma lista. Debe ser [...original].

const original = [1, 2, 3];
const copia = original;  @@
copia.push(4);
console.log(original); // esperado: [1, 2, 3]
