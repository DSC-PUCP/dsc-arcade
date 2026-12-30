// why: Un solo = asigna y siempre entra al if. Para comparar se usa ===.

let edad: number = 15;
if (edad = 18) {  @@
  console.log("Tienes 18 exactos");
}
