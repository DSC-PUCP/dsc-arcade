// why: Falta super().__init__(nombre): el nombre nunca se guarda.

class Animal:
    def __init__(self, nombre):
        self.nombre = nombre

class Perro(Animal):
    def __init__(self, nombre, raza):
        self.raza = raza  @@

print(Perro("Firulais", "pug").nombre)
