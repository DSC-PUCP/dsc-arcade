// why: Debe cumplir las dos condiciones: se usa &&, no ||.

// entra si es mayor de edad Y tiene entrada
const edad: number = 15;
const tieneEntrada: boolean = true;
if (edad >= 18 || tieneEntrada) {  @@
  console.log("Pasa");
}
