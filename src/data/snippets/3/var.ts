// why: Con var, i es compartida por todos los callbacks. Con let cada vuelta tiene su propia i.

for (var i = 0; i < 3; i++) {  @@
  setTimeout(() => console.log(i), 100);
}
// imprime 3, 3, 3 en vez de 0, 1, 2
