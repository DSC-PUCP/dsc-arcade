# why: contador - 1 no modifica nada: bucle infinito. Debe ser contador += 1.

contador = 0
while contador < 5:
    print("Iteración", contador)
    contador - 1  @@
