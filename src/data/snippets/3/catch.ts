// why: En un catch, e es unknown. Antes de usar .message hay que revisar e instanceof Error.

function validar(edad: number): void {
  if (edad < 18) throw new Error("Eres menor de edad");
}
try {
  validar(15);
} catch (e) {
  console.log(e.message);  @@
}
