// why: Ese return sale de main, no solo de esta vuelta. Debe ser return@forEach.

fun main() {
    listOf(1, 2, 3).forEach {
        if (it == 2) return  @@
        println(it)
    }
    println("Fin") // esperado: 1, 3, Fin
}
