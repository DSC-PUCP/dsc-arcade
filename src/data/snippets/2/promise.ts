// why: Una función async siempre devuelve una promesa: el tipo debe ser Promise<string>.

const esperar = (ms: number): Promise<void> =>
  new Promise((listo) => setTimeout(listo, ms));

async function cargar(): string {  @@
  await esperar(100);
  console.log("¡Listo!");
  return "ok";
}
cargar();
