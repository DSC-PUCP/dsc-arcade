// why: map no modifica la lista, devuelve otra nueva. Hay que guardar el resultado.

fun main() {
    val precios = mutableListOf(10, 20)
    precios.add(30)
    precios.map { it * 2 }  @@
    println(precios) // esperado: [20, 40, 60]
}
