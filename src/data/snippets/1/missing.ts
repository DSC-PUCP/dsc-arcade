// why: A luis le falta email, que es obligatorio en Usuario. O se agrega, o se declara email?: string.

interface Usuario {
  nombre: string;
  email: string;
}
const ana: Usuario = { nombre: "Ana", email: "ana@mail.com" };
const luis: Usuario = { nombre: "Luis" };  @@
console.log(ana.nombre, luis.nombre);
