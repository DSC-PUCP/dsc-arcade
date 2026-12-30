// why: "20" es un String, no un Int. Va sin comillas.

fun main() {
    val nombre: String = "Ana"
    val edad: Int = "20"  @@
    println("$nombre tiene $edad años")
}
