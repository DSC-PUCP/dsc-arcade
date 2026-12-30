// why: vidas es const y se intenta reasignar. Hay que declararla con let.

const vidas = 3;  @@
vidas = vidas - 1;  @@
console.log("Te quedan", vidas);
