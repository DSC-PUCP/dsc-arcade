// why: Gato promete cumplir Animal, pero le falta el método dormir().

interface Animal {
  nombre: string;
  dormir(): void;
}
class Gato implements Animal {  @@
  nombre: string = "Michi";
  maullar(): void {
    console.log("¡Miau!");
  }
}
new Gato().maullar();
