// why: Los meses empiezan en 0: el 1 es febrero. Para enero va new Date(2027, 0, 15).

// 15 de enero de 2027
const evento: Date = new Date(2027, 1, 15);  @@
const dia: number = evento.getDate();
const mes: string = evento.toLocaleString("es", { month: "long" });
console.log(dia, mes); // esperado: 15 enero
