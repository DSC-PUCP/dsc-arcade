// why: 3..1 es un rango vacío: no entra nunca. Para ir hacia atrás: 3 downTo 1.

fun main() {
    println("Cuenta regresiva")
    for (i in 3..1) {  @@
        println(i)
    }
    println("¡Despegue!")
}
