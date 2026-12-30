// why: length es una propiedad, no una función: va sin paréntesis.

fun main() {
    val palabra = "murciélago"
    val letras = palabra.length()  @@
    println("$palabra tiene $letras letras")
}
