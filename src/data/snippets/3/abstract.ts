// why: Figura es abstract: no se puede instanciar, solo heredar de ella.

abstract class Figura {
  nombre: string = "figura";
}
class Circulo extends Figura {
  nombre: string = "círculo";
}
const a: Figura = new Circulo();
const b: Figura = new Figura();  @@
console.log(a.nombre, b.nombre);
