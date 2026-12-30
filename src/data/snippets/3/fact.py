# why: factorial(n) se llama a sí misma con el mismo n: recursión infinita. Debe ser factorial(n - 1).

def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n)  @@
