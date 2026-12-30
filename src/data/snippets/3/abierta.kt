// why: En Kotlin las clases son finales por defecto. Para heredar debe ser open class.

class Animal(val nombre: String)  @@

class Perro(nombre: String) : Animal(nombre)  @@

fun main() {
    val mascota = Perro("Firulais")
    println(mascota.nombre)
}
