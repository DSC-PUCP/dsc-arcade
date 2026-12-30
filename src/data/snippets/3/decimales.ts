// why: 0.1 + 0.2 da 0.30000000000000004. Se compara con un margen: Math.abs(a - b) < 0.001.

const total = 0.1 + 0.2;
if (total === 0.3) {  @@
  console.log("Pago exacto");
} else {
  console.log("Pago incorrecto"); // 🤔
}
