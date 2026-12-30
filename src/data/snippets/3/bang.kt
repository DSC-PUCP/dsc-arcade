// why: !! lanza NullPointerException si es null, y "Rosa" no está. Usa ?. con un valor por defecto.

fun main() {
    val edades = mapOf("Ana" to 20, "Luis" to 22)
    val ana = edades["Ana"] ?: 0
    val rosa = edades["Rosa"]!!  @@
    println("Suma: ${ana + rosa}")
}
