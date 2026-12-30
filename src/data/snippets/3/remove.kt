// why: No se puede modificar la lista mientras se recorre. Usa notas.removeAll { it < 11 }.

fun main() {
    val notas = mutableListOf(8, 15, 9, 18)
    for (nota in notas) {
        if (nota < 11) {
            notas.remove(nota)  @@
        }
    }
    println(notas)
}
