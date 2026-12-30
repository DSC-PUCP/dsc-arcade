// why: Con unknown primero hay que verificar el tipo: typeof dato === "string".

function gritar(texto: string): string {
  return texto.toUpperCase();
}
function largo(dato: unknown): number {
  return dato.length;  @@
}
console.log(gritar("hola"), largo("hola"));
