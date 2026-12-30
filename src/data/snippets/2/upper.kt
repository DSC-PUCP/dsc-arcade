// why: Los String no cambian: falta guardar el resultado, nombre = nombre.uppercase().

fun main() {
    var nombre = "ana"
    nombre.uppercase()  @@
    println(nombre) // esperado: ANA
}
