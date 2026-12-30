// why: readln() devuelve String. Hay que convertirlo: readln().toInt().

fun main() {
    print("Edad: ")
    val edad: Int = readln()  @@
    println("El próximo año: ${edad + 1}")
}
