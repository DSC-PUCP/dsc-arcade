# why: Si todos son negativos, empezar en 0 hace que nunca se actualice. Debe iniciar con lista[0].

def maximo(lista):
    mayor = 0  @@
    for x in lista:
        if x > mayor:
            mayor = x
    return mayor

print(maximo([-5, -2, -9]))  # esperado: -2
