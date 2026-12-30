// why: Un when que devuelve un valor debe cubrir todos los casos: falta else.

fun main() {
    val nota = 15
    val mensaje = when (nota) {  @@
        20 -> "¡Perfecto!"
        0 -> "Uy..."
    }
    println(mensaje)
}
