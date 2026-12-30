// why: toInt es una función: le faltan los paréntesis, texto.toInt().

fun main() {
    val texto = "5"
    val numero = texto.toInt  @@
    println(numero + 3)
}
