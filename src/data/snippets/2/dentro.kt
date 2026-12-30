// why: total vuelve a 0 en cada vuelta. Debe declararse antes del for.

fun main() {
    var ultimo = 0
    for (precio in listOf(10, 20, 30)) {
        var total = 0  @@
        total += precio
        ultimo = total
    }
    println(ultimo) // esperado: 60
}
