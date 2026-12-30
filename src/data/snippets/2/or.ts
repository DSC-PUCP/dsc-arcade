// why: "domingo" solo siempre es verdadero. Hay que repetir: || dia === "domingo".

const dia: string = "lunes";
if (dia === "sábado" || "domingo") {  @@
  console.log("¡Fin de semana!");
} else {
  console.log("A clases");
}
