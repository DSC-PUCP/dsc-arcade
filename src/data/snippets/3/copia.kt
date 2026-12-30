// why: No copia: los dos nombres son la misma lista. Usa original.toMutableList().

fun main() {
    val original = mutableListOf(1, 2, 3)
    val copia = original  @@
    copia.add(4)
    println(original) // esperado: [1, 2, 3]
}
