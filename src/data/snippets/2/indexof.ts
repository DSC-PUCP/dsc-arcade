// why: indexOf devuelve 0 para el primero, y 0 es falso. Usa frutas.includes("mango").

const frutas: string[] = ["mango", "palta", "uva"];
if (frutas.indexOf("mango")) {  @@
  console.log("Sí hay mango");
} else {
  console.log("No hay mango"); // 🤔
}
