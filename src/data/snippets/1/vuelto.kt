// why: Los argumentos están al revés: debe ser vuelto(50, 35).

fun vuelto(pago: Int, precio: Int) = pago - precio

fun main() {
    // pagué 50 por algo de 35
    println(vuelto(35, 50))  @@
}
