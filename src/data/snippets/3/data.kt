// why: Una clase normal compara referencias. Para comparar contenido debe ser data class.

class Punto(val x: Int, val y: Int)  @@

fun main() {
    val a = Punto(1, 2)
    val b = Punto(1, 2)
    println(a == b) // esperado: true
}
