// why: Una tupla no se puede modificar. Si va a cambiar, usa una lista.

nombres = ["Ana", "Luis"]
punto = (3, 4)  @@
nombres[0] = "Rosa"
punto[0] = 10  @@
print(nombres, punto)
