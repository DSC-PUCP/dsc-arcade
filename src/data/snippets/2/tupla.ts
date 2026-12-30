// why: El tipo es una tupla de exactamente 2 números, y se le dan 3.

type Punto = [number, number];

const origen: Punto = [0, 0];
const meta: Punto = [4, 8, 2];  @@
console.log(origen, meta);
