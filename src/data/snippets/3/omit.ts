// why: Omit quita clave del tipo, así que el objeto Publico no puede tenerla.

interface Usuario {
  nombre: string;
  clave: string;
}
type Publico = Omit<Usuario, "clave">;

const ana: Usuario = { nombre: "Ana", clave: "1234" };
const luis: Publico = { nombre: "Luis", clave: "abcd" };  @@
console.log(ana.nombre, luis.nombre);
