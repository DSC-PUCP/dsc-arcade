// why: 3.5 es Double y no se convierte solo a Float. Falta el sufijo: 3.5f.

fun main() {
    val largo: Double = 2.0
    val ancho: Float = 3.5  @@
    val nombre: String = "Mesa"
    println("$nombre: $largo x $ancho")
}
