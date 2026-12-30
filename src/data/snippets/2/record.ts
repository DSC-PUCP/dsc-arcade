// why: Record<Dia, number> exige todos los días: falta miercoles.

type Dia = "lunes" | "martes" | "miercoles";

const horas: Record<Dia, number> = { lunes: 4, martes: 3 };  @@
const libre: Dia = "miercoles";
console.log(horas.lunes + horas.martes, libre);
