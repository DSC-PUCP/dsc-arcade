// why: Una arrow function no tiene su propio this. Debe ser saludar() { ... }.

const usuario = {
  nombre: "Ana",
  saludar: () => "Hola, " + this.nombre,  @@
};
console.log(usuario.saludar()); // esperado: Hola, Ana
