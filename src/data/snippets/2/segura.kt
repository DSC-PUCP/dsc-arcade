// why: correo puede ser null: hay que usar correo?.length.

fun main() {
    val nombre: String = "Ana"
    val correo: String? = null
    println(nombre.length)
    println(correo.length)  @@
}
