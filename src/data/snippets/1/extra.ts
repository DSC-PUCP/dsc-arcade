// why: La propiedad color no existe en el tipo Producto.

type Producto = {
  nombre: string;
  precio: number;
};
const mouse: Producto = {
  nombre: "Mouse",
  precio: 50,
  color: "negro",  @@
};
console.log(mouse.nombre);
