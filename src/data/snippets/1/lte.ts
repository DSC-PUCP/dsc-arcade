// why: Con <= se lee frutas[3], que no existe. Debe ser <.

const frutas = ["mango", "piña", "uva"];
for (let i = 0; i <= frutas.length; i++) {  @@
  console.log(frutas[i]);
}
