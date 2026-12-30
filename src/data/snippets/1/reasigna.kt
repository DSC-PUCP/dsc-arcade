// why: puntos es Int: una var puede cambiar de valor, pero no de tipo.

fun main() {
    var puntos = 0
    puntos = 10
    puntos = "veinte"  @@
    println(puntos)
}
