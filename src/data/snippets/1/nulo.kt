// why: Un String no acepta null. Para permitirlo se declara String?.

fun main() {
    var nombre: String = "Ana"
    var apodo: String = null  @@
    println("$nombre, alias $apodo")
}
