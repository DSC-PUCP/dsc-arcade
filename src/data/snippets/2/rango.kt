// why: Los índices van de 0 a size - 1. Se usa 0 until frutas.size o frutas.indices.

fun main() {
    val frutas = listOf("mango", "palta", "uva")
    for (i in 0..frutas.size) {  @@
        println(frutas[i])
    }
}
