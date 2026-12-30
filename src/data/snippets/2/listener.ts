// why: enviar() se ejecuta de inmediato. Hay que pasar la función: enviar (sin paréntesis).

const btn = document.querySelector("#enviar")!;
btn.addEventListener("click", enviar());  @@
function enviar() {
  alert("¡Enviado!");
}
