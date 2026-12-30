// why: total vuelve a 0 en cada vuelta. Debe ir antes del for.

precios = [10, 20, 30]
for p in precios:
    total = 0  @@
    total += p
print("Total:", total)  # esperado: 60
