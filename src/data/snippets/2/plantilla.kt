// why: Falta el $: así imprime {puntos} literal. Debe ser ${puntos} o $puntos.

fun main() {
    val nombre = "Ana"
    val puntos = 120
    println("Jugador: $nombre")
    println("Puntaje: {puntos}")  @@
}
