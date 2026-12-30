// why: Falta self: todo método recibe el objeto como primer parámetro.

class Perro:
    def __init__(self, nombre):
        self.nombre = nombre

    def ladrar():  @@
        print("¡Guau!")

Perro("Firulais").ladrar()
