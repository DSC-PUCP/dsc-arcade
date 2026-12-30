// why: for...in recorre los índices. Para los valores se usa for...of.

const frutas = ["mango", "palta"];
for (const fruta in frutas) {  @@
  console.log(fruta);
}
// esperado: mango, palta
