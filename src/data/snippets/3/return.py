// why: El return está dentro del for: termina en la primera vuelta. Va alineado con el for.

def sumar(numeros):
    total = 0
    for n in numeros:
        total += n
        return total  @@

print(sumar([1, 2, 3]))  # esperado: 6
