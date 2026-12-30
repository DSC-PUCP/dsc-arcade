// why: No copia: los dos nombres son la misma lista. Usa original.copy().

original = [1, 2, 3]
copia = original  @@
copia.append(4)
print(original)  # esperado: [1, 2, 3]
