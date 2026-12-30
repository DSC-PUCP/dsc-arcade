// why: Repite la misma fila 3 veces. Debe ser [[0] * 3 for _ in range(3)].

tablero = [[0] * 3] * 3  @@
tablero[0][0] = 1
for fila in tablero:
    print(fila)
# esperado: el 1 solo en la primera fila
