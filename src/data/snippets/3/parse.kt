// why: "12a" no es un número: toInt lanza una excepción. Usa toIntOrNull().

fun main() {
    val textos = listOf("10", "12a")
    val a = textos[0].toInt()
    val b = textos[1].toInt()  @@
    println(a + b)
}
